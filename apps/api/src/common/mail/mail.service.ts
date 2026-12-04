import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer, { Transporter } from 'nodemailer';
import { randomBytes } from 'crypto';

export interface SendMailInput {
  to: string;
  toName?: string;
  subject: string;
  textPart: string;
  htmlPart?: string;
}

/**
 * Resultado de un intento de envío. El servicio NUNCA lanza excepciones: devuelve el
 * estado para que cada flujo decida cómo continuar (p. ej., el segundo factor falla de
 * forma explícita en producción, mientras que el restablecimiento mantiene una respuesta
 * genérica para no revelar si el correo está registrado).
 */
export interface MailDeliveryResult {
  delivered: boolean;
  /** true cuando falta la configuración o el envío no se intentó. */
  skipped: boolean;
  statusCode?: number;
  error?: string;
}

/** Transporte de envío activo. */
type MailTransport = 'gmail-api' | 'smtp' | 'none';

interface GmailApiConfig {
  clientId: string;
  clientSecret: string;
  refreshToken: string;
  tokenUrl: string;
}

const GMAIL_SEND_URL = 'https://gmail.googleapis.com/gmail/v1/users/me/messages/send';
const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';
/** Margen para renovar el access token antes de que caduque (los de Google duran ~1 h). */
const GMAIL_TOKEN_SKEW_MS = 60_000;

function describeError(error: unknown): string {
  if (error instanceof Error) return error.message;
  const candidate = error as { response?: string; code?: string; message?: string };
  return (
    candidate.response ??
    candidate.message ??
    (candidate.code ? `Código ${candidate.code}` : 'Error desconocido del servidor de correo')
  );
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Convierte un cuerpo en texto plano a HTML conservando los saltos de línea (en HTML los
 * "\n" se colapsan) y convirtiendo las URLs en enlaces clicables. Se escapa el contenido
 * para no romper el HTML ni permitir inyección.
 *
 * Solo se usa como respaldo: cada flujo envía ya su propio `htmlPart` con la plantilla
 * del sistema (ver common/mail/mail.templates.ts).
 */
function renderTextAsHtml(text: string): string {
  const linked = escapeHtml(text).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1">$1</a>');
  return `<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#1f2937">${linked.replace(
    /\r?\n/g,
    '<br>',
  )}</div>`;
}

function formatAddress(email: string, name?: string): string {
  return name ? `${name} <${email}>` : email;
}

/** Codifica cabeceras con caracteres no ASCII (tildes, etc.) según RFC 2047. */
function encodeHeader(value: string): string {
  // eslint-disable-next-line no-control-regex
  if (/^[\x20-\x7E]*$/.test(value)) return value;
  return `=?UTF-8?B?${Buffer.from(value, 'utf8').toString('base64')}?=`;
}

/** Construye un mensaje MIME `multipart/alternative` (texto + HTML) para la Gmail API. */
function buildMimeMessage(message: {
  from: string;
  to: string;
  subject: string;
  text: string;
  html: string;
}): string {
  const boundary = `hisdata_${randomBytes(16).toString('hex')}`;
  return [
    `From: ${message.from}`,
    `To: ${message.to}`,
    `Subject: ${encodeHeader(message.subject)}`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    '',
    `--${boundary}`,
    'Content-Type: text/plain; charset="UTF-8"',
    'Content-Transfer-Encoding: base64',
    '',
    Buffer.from(message.text, 'utf8').toString('base64'),
    `--${boundary}`,
    'Content-Type: text/html; charset="UTF-8"',
    'Content-Transfer-Encoding: base64',
    '',
    Buffer.from(message.html, 'utf8').toString('base64'),
    `--${boundary}--`,
    '',
  ].join('\r\n');
}

/** La Gmail API espera el mensaje en base64url. */
function toBase64Url(value: string): string {
  return Buffer.from(value, 'utf8')
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

/** Extrae el mensaje legible del error JSON que devuelve Google. */
function parseGoogleError(raw: string): string | undefined {
  try {
    const parsed = JSON.parse(raw) as {
      error?: string | { message?: string; status?: string };
      error_description?: string;
    };
    if (typeof parsed.error === 'string') return parsed.error_description ?? parsed.error;
    return parsed.error?.message ?? parsed.error?.status;
  } catch {
    return undefined;
  }
}

/**
 * Envío transaccional de correo, usado por:
 *  - Restablecimiento de contraseña (auth.service.ts)
 *  - Código de verificación / segundo factor (auth.service.ts)
 *  - Creación de usuario con contraseña temporal (users.service.ts)
 *  - Canal EMAIL del módulo de notificaciones (notifications.service.ts)
 *
 * El servicio elige el transporte automáticamente por prioridad:
 *
 *  1. Gmail API (OAuth2 sobre HTTPS/443) — recomendado en producción. Render (plan Free)
 *     bloquea las conexiones SMTP salientes (puertos 25/465/587), por lo que el envío por
 *     SMTP termina en "Connection timeout". La Gmail API usa HTTPS y sí funciona. Usa la
 *     misma cuenta de Gmail como remitente. Variables: GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET,
 *     GMAIL_REFRESH_TOKEN, MAIL_FROM_EMAIL (debe ser esa cuenta), MAIL_FROM_NAME,
 *     GMAIL_TOKEN_URL (opcional).
 *
 *  2. SMTP (nodemailer) — alternativa para desarrollo local, donde no hay bloqueo de
 *     puertos. Variables: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS.
 *
 * Si hay más de uno configurado se usa el de mayor prioridad (Gmail API > SMTP). Si no hay
 * ninguno, el servicio queda deshabilitado: cada envío se omite con un aviso y la petición
 * del usuario sigue funcionando (el correo no es un requisito para crear un usuario o
 * registrar una notificación).
 */
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  private readonly transport: MailTransport;
  private readonly fromEmail?: string;
  private readonly fromName: string;

  private readonly gmailApi: GmailApiConfig | null;
  private readonly smtpTransporter: Transporter | null;

  /** Access token de Gmail en caché (evita pedir uno nuevo en cada envío). */
  private gmailToken?: { value: string; expiresAt: number };

  constructor(private readonly configService: ConfigService) {
    this.fromName = this.configService.get<string>('MAIL_FROM_NAME') ?? 'HISDATA';

    // --- Gmail API (OAuth2 sobre HTTPS) ---
    const gmailClientId = this.configService.get<string>('GMAIL_CLIENT_ID')?.trim();
    const gmailClientSecret = this.configService.get<string>('GMAIL_CLIENT_SECRET')?.trim();
    const gmailRefreshToken = this.configService.get<string>('GMAIL_REFRESH_TOKEN')?.trim();
    const gmailTokenUrl = (
      this.configService.get<string>('GMAIL_TOKEN_URL') ?? GOOGLE_TOKEN_URL
    ).trim();
    this.gmailApi =
      gmailClientId && gmailClientSecret && gmailRefreshToken
        ? {
            clientId: gmailClientId,
            clientSecret: gmailClientSecret,
            refreshToken: gmailRefreshToken,
            tokenUrl: gmailTokenUrl,
          }
        : null;

    // --- SMTP (nodemailer) ---
    const smtpHost = this.configService.get<string>('SMTP_HOST')?.trim();
    const smtpPort = Number(this.configService.get<string>('SMTP_PORT') ?? 465);
    const smtpUser = this.configService.get<string>('SMTP_USER')?.trim();
    const smtpPass = this.configService.get<string>('SMTP_PASS');
    this.smtpTransporter =
      smtpHost && smtpUser && smtpPass
        ? nodemailer.createTransport({
            host: smtpHost,
            port: smtpPort,
            secure: smtpPort === 465,
            auth: { user: smtpUser, pass: smtpPass },
            // Timeouts explícitos: sin ellos, un servidor de correo que no responde deja
            // colgada la petición HTTP hasta que el navegador la corta.
            connectionTimeout: 10_000,
            greetingTimeout: 10_000,
            socketTimeout: 15_000,
          })
        : null;

    this.transport = this.gmailApi ? 'gmail-api' : this.smtpTransporter ? 'smtp' : 'none';

    // Remitente: el configurado o, en su defecto, el usuario SMTP.
    this.fromEmail =
      this.configService.get<string>('MAIL_FROM_EMAIL')?.trim() || smtpUser || undefined;

    this.logConfiguration();
  }

  private logConfiguration(): void {
    if (this.transport === 'none') {
      this.logger.warn(
        'Correo no configurado (faltan GMAIL_CLIENT_ID/GMAIL_CLIENT_SECRET/GMAIL_REFRESH_TOKEN ' +
          'y SMTP_HOST/SMTP_USER/SMTP_PASS). Los correos transaccionales no se enviarán; ' +
          'se registrará un aviso por cada intento.',
      );
      return;
    }

    if (!this.fromEmail) {
      this.logger.warn(
        'MAIL_FROM_EMAIL no está definido: los correos transaccionales no se enviarán realmente.',
      );
      return;
    }

    if (this.transport === 'gmail-api' && this.gmailApi) {
      this.logger.log(
        `Correo configurado vía Gmail API (OAuth2/HTTPS) — remitente: ${this.fromEmail}.`,
      );

      // Comprobación no bloqueante de las credenciales: pide un access token una vez.
      void this.getGmailAccessToken(this.gmailApi)
        .then(() => this.logger.log('Credenciales de Gmail API verificadas correctamente.'))
        .catch((error: unknown) =>
          this.logger.warn(`No se pudo verificar la Gmail API: ${describeError(error)}.`),
        );
      return;
    }

    this.logger.log(`Correo configurado vía SMTP — remitente: ${this.fromEmail}.`);

    // Comprobación de conectividad no bloqueante. En el plan Free de Render los puertos SMTP
    // suelen estar bloqueados: por eso se recomienda la Gmail API, que usa HTTPS.
    void this.smtpTransporter
      ?.verify()
      .then(() => this.logger.log('Conexión SMTP verificada correctamente.'))
      .catch((error: unknown) =>
        this.logger.warn(`No se pudo verificar la conexión SMTP: ${describeError(error)}.`),
      );
  }

  /** true cuando hay un transporte y un remitente configurados. */
  isConfigured(): boolean {
    return this.transport !== 'none' && Boolean(this.fromEmail);
  }

  async send(input: SendMailInput): Promise<MailDeliveryResult> {
    if (!this.isConfigured()) {
      // No se registra el contenido del correo (puede incluir tokens o datos personales),
      // solo el hecho de que un envío fue omitido por falta de configuración.
      this.logger.warn(
        `Envío de correo omitido (correo no configurado) — asunto: "${input.subject}"`,
      );
      return {
        delivered: false,
        skipped: true,
        error: 'El correo no está configurado (credenciales o remitente ausentes).',
      };
    }

    return this.transport === 'gmail-api'
      ? this.sendViaGmailApi(input)
      : this.sendViaSmtp(input);
  }

  private buildMessage(input: SendMailInput): {
    from: string;
    to: string;
    subject: string;
    text: string;
    html: string;
  } {
    return {
      from: formatAddress(this.fromEmail as string, this.fromName),
      to: formatAddress(input.to, input.toName),
      subject: input.subject,
      text: input.textPart,
      html: input.htmlPart ?? renderTextAsHtml(input.textPart),
    };
  }

  /**
   * Obtiene un access token de Google a partir del refresh token (flujo OAuth2
   * `refresh_token`) y lo mantiene en caché hasta poco antes de su caducidad.
   */
  private async getGmailAccessToken(gmail: GmailApiConfig): Promise<string> {
    const now = Date.now();
    if (this.gmailToken && this.gmailToken.expiresAt > now + GMAIL_TOKEN_SKEW_MS) {
      return this.gmailToken.value;
    }

    const response = await fetch(gmail.tokenUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: gmail.clientId,
        client_secret: gmail.clientSecret,
        refresh_token: gmail.refreshToken,
        grant_type: 'refresh_token',
      }),
    });

    const raw = await response.text();
    if (!response.ok) {
      throw new Error(
        `No se pudo obtener el token de Google (${response.status}): ${
          parseGoogleError(raw) ?? raw.slice(0, 200)
        }`,
      );
    }

    const parsed = JSON.parse(raw) as { access_token?: string; expires_in?: number };
    if (!parsed.access_token) {
      throw new Error('La respuesta de Google no incluyó access_token.');
    }

    const expiresAt = now + (parsed.expires_in ?? 3600) * 1000;
    this.gmailToken = { value: parsed.access_token, expiresAt };
    return parsed.access_token;
  }

  /**
   * Envía el mensaje con la Gmail API (`users.messages.send`) sobre HTTPS/443. Es el
   * transporte que funciona en el plan Free de Render, donde el SMTP saliente está bloqueado.
   */
  private async sendViaGmailApi(input: SendMailInput): Promise<MailDeliveryResult> {
    const gmail = this.gmailApi as GmailApiConfig;

    try {
      const accessToken = await this.getGmailAccessToken(gmail);
      const raw = toBase64Url(buildMimeMessage(this.buildMessage(input)));

      const response = await fetch(GMAIL_SEND_URL, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ raw }),
      });

      const body = await response.text();
      if (!response.ok) {
        const error = parseGoogleError(body) ?? `Gmail API respondió ${response.status}`;
        this.logger.error(
          `Fallo al enviar correo vía Gmail API (asunto: "${input.subject}"): ${error}.`,
        );
        return { delivered: false, skipped: false, statusCode: response.status, error };
      }

      return { delivered: true, skipped: false, statusCode: response.status };
    } catch (error) {
      // Nunca se deja caer la petición original del usuario por un fallo del servidor de
      // correo; se registra el mensaje técnico (sin datos sensibles) para diagnósticos.
      const message = describeError(error);
      this.logger.error(
        `Fallo al enviar correo vía Gmail API (asunto: "${input.subject}"): ${message}. ` +
          'Revisa GMAIL_CLIENT_ID/GMAIL_CLIENT_SECRET/GMAIL_REFRESH_TOKEN y que ' +
          'MAIL_FROM_EMAIL sea la cuenta de Gmail autorizada.',
      );
      return { delivered: false, skipped: false, error: message };
    }
  }

  private async sendViaSmtp(input: SendMailInput): Promise<MailDeliveryResult> {
    const transporter = this.smtpTransporter as Transporter;

    try {
      const info = await transporter.sendMail(this.buildMessage(input));

      // El servidor SMTP indica explícitamente a qué destinatarios aceptó el mensaje.
      // Si la lista está vacía, el correo no salió y no debe reportarse como entregado.
      const accepted = Array.isArray(info.accepted) ? info.accepted.length : 0;
      if (accepted === 0) {
        this.logger.error(
          `El servidor SMTP no aceptó ningún destinatario (asunto: "${input.subject}").`,
        );
        return {
          delivered: false,
          skipped: false,
          error: 'El servidor de correo no aceptó el destinatario.',
        };
      }

      return { delivered: true, skipped: false };
    } catch (error) {
      const message = describeError(error);
      this.logger.error(
        `Fallo al enviar correo vía SMTP (asunto: "${input.subject}"): ${message}. ` +
          'Revisa SMTP_HOST/SMTP_PORT/SMTP_USER/SMTP_PASS y que SMTP_PASS sea una ' +
          '«Contraseña de aplicación» de Gmail.',
      );
      return { delivered: false, skipped: false, error: message };
    }
  }
}
