import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer, { Transporter } from 'nodemailer';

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
type MailTransport = 'mailjet' | 'smtp' | 'none';

interface MailjetConfig {
  apiKey: string;
  secretKey: string;
  apiUrl: string;
}

/** Límite de espera de la API HTTP de Mailjet para no colgar la petición del usuario. */
const MAILJET_TIMEOUT_MS = 15_000;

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

/**
 * Envío transaccional de correo, usado por:
 *  - Restablecimiento de contraseña (auth.service.ts)
 *  - Código de verificación / segundo factor (auth.service.ts)
 *  - Creación de usuario con contraseña temporal (users.service.ts)
 *  - Canal EMAIL del módulo de notificaciones (notifications.service.ts)
 *
 * Se admiten dos transportes y el servicio elige uno automáticamente por prioridad:
 *
 *  1. Mailjet (API HTTP v3.1 sobre HTTPS/443) — recomendado en producción. Render (plan
 *     Free) bloquea las conexiones SMTP salientes (puertos 25/465/587), por lo que el envío
 *     por SMTP termina en "Connection timeout" y el correo nunca sale. La API de Mailjet usa
 *     HTTPS y sí funciona. Variables: MAILJET_API_KEY, MAILJET_SECRET_KEY, MAIL_FROM_EMAIL
 *     (debe ser un remitente verificado en Mailjet), MAIL_FROM_NAME, MAILJET_API_URL
 *     (opcional).
 *
 *  2. SMTP (nodemailer) — alternativa para desarrollo local, donde no hay bloqueo de
 *     puertos. Variables: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS.
 *
 * Si hay más de uno configurado se usa el de mayor prioridad (Mailjet > SMTP). Si no hay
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

  private readonly mailjet: MailjetConfig | null;
  private readonly smtpTransporter: Transporter | null;

  constructor(private readonly configService: ConfigService) {
    this.fromName = this.configService.get<string>('MAIL_FROM_NAME') ?? 'HISDATA';

    // --- Mailjet (HTTP API) ---
    const mailjetApiKey = this.configService.get<string>('MAILJET_API_KEY')?.trim();
    const mailjetSecretKey = this.configService.get<string>('MAILJET_SECRET_KEY')?.trim();
    const mailjetApiUrl = (
      this.configService.get<string>('MAILJET_API_URL') ?? 'https://api.mailjet.com'
    ).replace(/\/+$/, '');
    this.mailjet =
      mailjetApiKey && mailjetSecretKey
        ? { apiKey: mailjetApiKey, secretKey: mailjetSecretKey, apiUrl: mailjetApiUrl }
        : null;

    // --- SMTP (nodemailer) ---
    const smtpHost = this.configService.get<string>('SMTP_HOST');
    const smtpPort = Number(this.configService.get<string>('SMTP_PORT') ?? 465);
    const smtpUser = this.configService.get<string>('SMTP_USER');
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

    this.transport = this.mailjet ? 'mailjet' : this.smtpTransporter ? 'smtp' : 'none';

    // Remitente: el configurado o, en su defecto, el usuario SMTP. Con Mailjet es
    // obligatorio (debe ser un remitente verificado en el panel de Mailjet).
    this.fromEmail =
      this.configService.get<string>('MAIL_FROM_EMAIL')?.trim() || smtpUser || undefined;

    this.logConfiguration();
  }

  private logConfiguration(): void {
    if (this.transport === 'none') {
      this.logger.warn(
        'Correo no configurado (faltan MAILJET_API_KEY/MAILJET_SECRET_KEY y ' +
          'SMTP_HOST/SMTP_USER/SMTP_PASS). Los correos transaccionales no se enviarán; ' +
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

    if (this.transport === 'mailjet' && this.mailjet) {
      this.logger.log(
        `Correo configurado vía Mailjet (${this.mailjet.apiUrl}) — remitente: ${this.fromEmail}.`,
      );
      return;
    }

    this.logger.log(`Correo configurado vía SMTP — remitente: ${this.fromEmail}.`);

    // Comprobación de conectividad no bloqueante para dejar constancia de si las credenciales
    // SMTP funcionan. En producción los puertos SMTP suelen estar bloqueados: por eso se
    // recomienda Mailjet, que usa HTTPS.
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

    return this.transport === 'mailjet'
      ? this.sendViaMailjet(input)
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
   * Envío a través de la API HTTP v3.1 de Mailjet (HTTPS/443). Autenticación Basic con
   * "API Key : Secret Key". La respuesta es `{ Messages: [...] }` y hay que revisar el
   * estado de cada mensaje: Mailjet puede devolver HTTP 200 con Status "error".
   */
  private async sendViaMailjet(input: SendMailInput): Promise<MailDeliveryResult> {
    const mailjet = this.mailjet as MailjetConfig;
    const message = this.buildMessage(input);

    const payload = {
      Messages: [
        {
          From: { Email: this.fromEmail as string, Name: this.fromName },
          To: [input.toName ? { Email: input.to, Name: input.toName } : { Email: input.to }],
          Subject: message.subject,
          TextPart: message.text,
          HTMLPart: message.html,
        },
      ],
    };

    // AbortController manual (en lugar de AbortSignal.timeout) para garantizar el timeout
    // en cualquier versión de Node soportada.
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), MAILJET_TIMEOUT_MS);

    try {
      const response = await fetch(`${mailjet.apiUrl}/v3.1/send`, {
        method: 'POST',
        headers: {
          Authorization: `Basic ${Buffer.from(
            `${mailjet.apiKey}:${mailjet.secretKey}`,
          ).toString('base64')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      const raw = await response.text();
      const parsed = this.parseMailjetResponse(raw);

      if (!response.ok) {
        const error = parsed.error ?? `Mailjet respondió ${response.status}`;
        this.logger.error(
          `Fallo al enviar correo vía Mailjet (asunto: "${input.subject}"): ${error}.`,
        );
        return { delivered: false, skipped: false, statusCode: response.status, error };
      }

      if (!parsed.ok) {
        const error = parsed.error ?? 'Mailjet no confirmó el envío.';
        this.logger.error(
          `Fallo al enviar correo vía Mailjet (asunto: "${input.subject}"): ${error}.`,
        );
        return { delivered: false, skipped: false, statusCode: response.status, error };
      }

      return { delivered: true, skipped: false, statusCode: response.status };
    } catch (error) {
      // Nunca se deja caer la petición original del usuario por un fallo del servidor de
      // correo; se registra el mensaje técnico (sin datos sensibles) para diagnósticos.
      const message = describeError(error);
      this.logger.error(
        `Fallo al enviar correo vía Mailjet (asunto: "${input.subject}"): ${message}. ` +
          'Revisa MAILJET_API_KEY/MAILJET_SECRET_KEY y que MAIL_FROM_EMAIL sea un ' +
          'remitente verificado en Mailjet.',
      );
      return { delivered: false, skipped: false, error: message };
    } finally {
      clearTimeout(timer);
    }
  }

  /**
   * Mailjet responde `{ Messages: [{ Status: "success" | "error", Errors: [...] }] }`.
   * Se considera éxito solo si el primer mensaje trae Status "success".
   */
  private parseMailjetResponse(raw: string): { ok: boolean; error?: string } {
    if (!raw) return { ok: false, error: 'Respuesta vacía de Mailjet.' };
    try {
      const parsed = JSON.parse(raw) as {
        Messages?: Array<{
          Status?: string;
          Errors?: Array<{ ErrorMessage?: string; ErrorCode?: string }>;
        }>;
      };
      const first = parsed.Messages?.[0];
      if (first?.Status === 'success') return { ok: true };

      const errors = (first?.Errors ?? [])
        .map((item) => item.ErrorMessage ?? item.ErrorCode)
        .filter((value): value is string => Boolean(value));

      return {
        ok: false,
        error: errors.length > 0 ? errors.join(' | ') : (first?.Status ?? raw),
      };
    } catch {
      return { ok: false, error: `Respuesta no reconocida de Mailjet: ${raw.slice(0, 300)}` };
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
          'Revisa SMTP_HOST/SMTP_PORT/SMTP_USER/SMTP_PASS.',
      );
      return { delivered: false, skipped: false, error: message };
    }
  }
}
