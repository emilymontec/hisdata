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
type MailTransport = 'apps-script' | 'mailgun' | 'smtp' | 'none';

interface MailgunConfig {
  apiKey: string;
  domain: string;
  apiUrl: string;
}

interface AppsScriptConfig {
  /** URL del Web App desplegado (termina en /exec). */
  url: string;
  /** Token compartido que valida el propio script antes de enviar. */
  token: string;
}

/** Límite de espera de la API HTTP de Mailgun para no colgar la petición del usuario. */
const MAILGUN_TIMEOUT_MS = 15_000;

/**
 * El Web App de Apps Script puede tardar (arranque en frío + redirección a
 * script.googleusercontent.com), por eso el margen es algo mayor que en Mailgun.
 */
const APPS_SCRIPT_TIMEOUT_MS = 20_000;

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
 * Se admiten tres transportes y el servicio elige uno automáticamente por prioridad:
 *
 *  1. Google Apps Script (HTTP sobre HTTPS/443) — recomendado en producción. Render (plan
 *     Free) bloquea las conexiones SMTP salientes (puertos 25/465/587), por lo que el envío
 *     por SMTP termina en "Connection timeout" y el correo nunca sale. Un Web App de Apps
 *     Script publicado con "Cualquiera" expone un endpoint HTTPS que envía desde la cuenta
 *     de Google que actúa como propietario del script (sin necesidad de dominio propio y sin
 *     guardar contraseñas: se autentica con un token compartido). Variables:
 *     APPS_SCRIPT_WEBAPP_URL, APPS_SCRIPT_TOKEN, MAIL_FROM_NAME, MAIL_FROM_EMAIL (opcional,
 *     como Reply-To).
 *
 *  2. Mailgun (API HTTP sobre HTTPS/443) — alternativa también válida en producción.
 *     Variables: MAILGUN_API_KEY, MAILGUN_DOMAIN, MAILGUN_API_URL (opcional).
 *
 *  3. SMTP (nodemailer) — alternativa para desarrollo local, donde no hay bloqueo de
 *     puertos. Variables: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS.
 *
 * Si hay más de uno configurado se usa el de mayor prioridad (Apps Script > Mailgun > SMTP).
 * Si no hay ninguno, el servicio queda deshabilitado: cada envío se omite con un aviso y la
 * petición del usuario sigue funcionando (el correo no es un requisito para crear un usuario
 * o registrar una notificación).
 */
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  private readonly transport: MailTransport;
  private readonly fromEmail?: string;
  private readonly fromName: string;

  private readonly appsScript: AppsScriptConfig | null;
  private readonly mailgun: MailgunConfig | null;
  private readonly smtpTransporter: Transporter | null;

  constructor(private readonly configService: ConfigService) {
    this.fromName = this.configService.get<string>('MAIL_FROM_NAME') ?? 'HISDATA';

    // --- Google Apps Script (Web App) ---
    const appsScriptUrl = this.configService.get<string>('APPS_SCRIPT_WEBAPP_URL')?.trim();
    const appsScriptToken = this.configService.get<string>('APPS_SCRIPT_TOKEN')?.trim();
    this.appsScript =
      appsScriptUrl && appsScriptToken ? { url: appsScriptUrl, token: appsScriptToken } : null;

    // --- Mailgun (HTTP API) ---
    const mailgunApiKey = this.configService.get<string>('MAILGUN_API_KEY')?.trim();
    const mailgunDomain = this.configService.get<string>('MAILGUN_DOMAIN')?.trim();
    const mailgunApiUrl = (
      this.configService.get<string>('MAILGUN_API_URL') ?? 'https://api.mailgun.net'
    ).replace(/\/+$/, '');
    this.mailgun =
      mailgunApiKey && mailgunDomain
        ? { apiKey: mailgunApiKey, domain: mailgunDomain, apiUrl: mailgunApiUrl }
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

    this.transport = this.appsScript
      ? 'apps-script'
      : this.mailgun
        ? 'mailgun'
        : this.smtpTransporter
          ? 'smtp'
          : 'none';

    // Remitente: el configurado, o el postmaster del dominio de Mailgun, o el usuario SMTP.
    // Con Apps Script el remitente real lo decide la cuenta de Google del script; aquí solo
    // se usa como dirección de respuesta (Reply-To) si está definida.
    const configuredFrom = this.configService.get<string>('MAIL_FROM_EMAIL')?.trim();
    this.fromEmail =
      configuredFrom ||
      (this.mailgun ? `postmaster@${this.mailgun.domain}` : smtpUser ?? undefined);

    this.logConfiguration();
  }

  private logConfiguration(): void {
    if (this.transport === 'none') {
      this.logger.warn(
        'Correo no configurado (faltan APPS_SCRIPT_WEBAPP_URL/APPS_SCRIPT_TOKEN, ' +
          'MAILGUN_API_KEY/MAILGUN_DOMAIN y SMTP_HOST/SMTP_USER/SMTP_PASS). Los correos ' +
          'transaccionales no se enviarán; se registrará un aviso por cada intento.',
      );
      return;
    }

    if (this.transport === 'apps-script') {
      this.logger.log(
        'Correo configurado vía Google Apps Script (Web App) — remitente: ' +
          `${this.fromEmail ?? 'cuenta de Google propietaria del script'}.`,
      );
      return;
    }

    if (!this.fromEmail) {
      this.logger.warn(
        'MAIL_FROM_EMAIL no está definido: los correos transaccionales no se enviarán realmente.',
      );
      return;
    }

    if (this.transport === 'mailgun' && this.mailgun) {
      this.logger.log(
        `Correo configurado vía Mailgun (${this.mailgun.apiUrl}, dominio ` +
          `${this.mailgun.domain}) — remitente: ${this.fromEmail}.`,
      );
      return;
    }

    this.logger.log(`Correo configurado vía SMTP — remitente: ${this.fromEmail}.`);

    // Comprobación de conectividad no bloqueante para dejar constancia de si las credenciales
    // SMTP funcionan. En producción los puertos SMTP suelen estar bloqueados: por eso se
    // recomienda Apps Script o Mailgun, que usan HTTPS.
    void this.smtpTransporter
      ?.verify()
      .then(() => this.logger.log('Conexión SMTP verificada correctamente.'))
      .catch((error: unknown) =>
        this.logger.warn(`No se pudo verificar la conexión SMTP: ${describeError(error)}.`),
      );
  }

  /** true cuando hay un transporte configurado. */
  isConfigured(): boolean {
    return this.transport !== 'none';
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

    switch (this.transport) {
      case 'apps-script':
        return this.sendViaAppsScript(input);
      case 'mailgun':
        return this.sendViaMailgun(input);
      default:
        return this.sendViaSmtp(input);
    }
  }

  private buildMessage(input: SendMailInput): {
    from: string;
    to: string;
    subject: string;
    text: string;
    html: string;
  } {
    return {
      from: this.fromEmail ? formatAddress(this.fromEmail, this.fromName) : this.fromName,
      to: formatAddress(input.to, input.toName),
      subject: input.subject,
      text: input.textPart,
      html: input.htmlPart ?? renderTextAsHtml(input.textPart),
    };
  }

  /**
   * Envío a través del Web App de Google Apps Script. El script recibe el token junto al
   * mensaje y llama a MailApp.sendEmail() desde la cuenta de Google propietaria. La respuesta
   * viene como JSON `{ ok: true }` o `{ ok: false, error: "..." }`.
   *
   * Nota: Apps Script responde con una redirección (302) hacia script.googleusercontent.com;
   * `fetch` la sigue automáticamente, así que aquí solo se lee la respuesta final.
   */
  private async sendViaAppsScript(input: SendMailInput): Promise<MailDeliveryResult> {
    const config = this.appsScript as AppsScriptConfig;
    const message = this.buildMessage(input);

    const payload = {
      token: config.token,
      to: message.to,
      subject: message.subject,
      text: message.text,
      html: message.html,
      fromName: this.fromName,
      replyTo: this.fromEmail ?? null,
    };

    // AbortController manual (en lugar de AbortSignal.timeout) para garantizar el timeout
    // en cualquier versión de Node soportada.
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), APPS_SCRIPT_TIMEOUT_MS);

    try {
      const response = await fetch(config.url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      const raw = await response.text();

      if (!response.ok) {
        const error =
          this.parseAppsScriptResponse(raw).error ?? `Apps Script respondió ${response.status}`;
        this.logger.error(
          `Fallo al enviar correo vía Apps Script (asunto: "${input.subject}"): ${error}.`,
        );
        return { delivered: false, skipped: false, statusCode: response.status, error };
      }

      const parsed = this.parseAppsScriptResponse(raw);
      if (!parsed.ok) {
        const error = parsed.error ?? 'El Web App no confirmó el envío.';
        this.logger.error(
          `Fallo al enviar correo vía Apps Script (asunto: "${input.subject}"): ${error}.`,
        );
        return { delivered: false, skipped: false, statusCode: response.status, error };
      }

      return { delivered: true, skipped: false, statusCode: response.status };
    } catch (error) {
      // Nunca se deja caer la petición original del usuario por un fallo del servidor de
      // correo; se registra el mensaje técnico (sin datos sensibles) para diagnósticos.
      const message = describeError(error);
      this.logger.error(
        `Fallo al enviar correo vía Apps Script (asunto: "${input.subject}"): ${message}. ` +
          'Revisa APPS_SCRIPT_WEBAPP_URL/APPS_SCRIPT_TOKEN y que el Web App esté desplegado ' +
          'como "Cualquiera".',
      );
      return { delivered: false, skipped: false, error: message };
    } finally {
      clearTimeout(timer);
    }
  }

  /**
   * El Web App devuelve JSON `{ ok: true }` o `{ ok: false, error: "..." }`. Si la respuesta
   * no es JSON (p. ej., la página HTML de inicio de sesión de Google), se considera fallo:
   * normalmente indica que el despliegue no tiene acceso "Cualquiera" o la URL es incorrecta.
   */
  private parseAppsScriptResponse(raw: string): { ok: boolean; error?: string } {
    if (!raw) return { ok: false, error: 'Respuesta vacía del Web App de Apps Script.' };
    try {
      const parsed = JSON.parse(raw) as { ok?: boolean; error?: string; message?: string };
      if (parsed.ok === true) return { ok: true };
      return {
        ok: false,
        error: parsed.error ?? parsed.message ?? 'El Web App no confirmó el envío.',
      };
    } catch {
      return {
        ok: false,
        error: `Respuesta no reconocida del Web App (¿acceso distinto de "Cualquiera"?): ${raw.slice(
          0,
          300,
        )}`,
      };
    }
  }

  private async sendViaMailgun(input: SendMailInput): Promise<MailDeliveryResult> {
    const mailgun = this.mailgun as MailgunConfig;
    const message = this.buildMessage(input);

    const body = new URLSearchParams({
      from: message.from,
      to: message.to,
      subject: message.subject,
      text: message.text,
      html: message.html,
    });

    // AbortController manual (en lugar de AbortSignal.timeout) para garantizar el timeout
    // en cualquier versión de Node soportada.
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), MAILGUN_TIMEOUT_MS);

    try {
      const response = await fetch(`${mailgun.apiUrl}/v3/${mailgun.domain}/messages`, {
        method: 'POST',
        headers: {
          Authorization: `Basic ${Buffer.from(`api:${mailgun.apiKey}`).toString('base64')}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: body.toString(),
        signal: controller.signal,
      });

      const raw = await response.text();

      if (!response.ok) {
        const error = this.extractMailgunError(raw) ?? `Mailgun respondió ${response.status}`;
        this.logger.error(
          `Fallo al enviar correo vía Mailgun (asunto: "${input.subject}"): ${error}.`,
        );
        return { delivered: false, skipped: false, statusCode: response.status, error };
      }

      return { delivered: true, skipped: false, statusCode: response.status };
    } catch (error) {
      // Nunca se deja caer la petición original del usuario por un fallo del servidor de
      // correo; se registra el mensaje técnico (sin datos sensibles) para diagnósticos.
      const message = describeError(error);
      this.logger.error(
        `Fallo al enviar correo vía Mailgun (asunto: "${input.subject}"): ${message}. ` +
          'Revisa MAILGUN_API_KEY/MAILGUN_DOMAIN y que el dominio esté activo y autorizado.',
      );
      return { delivered: false, skipped: false, error: message };
    } finally {
      clearTimeout(timer);
    }
  }

  /** Mailgun devuelve JSON `{ message: "..." }` en los errores; si no, se usa el texto crudo. */
  private extractMailgunError(raw: string): string | null {
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw) as { message?: string };
      return parsed.message ?? raw;
    } catch {
      return raw;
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
