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
 * Solo se usa como respaldo: cada flujo enviará ya su propio `htmlPart` con la plantilla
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

/**
 * Envío transaccional de correo por SMTP (nodemailer), usado por:
 *  - Restablecimiento de contraseña (auth.service.ts)
 *  - Código de verificación / segundo factor (auth.service.ts)
 *  - Creación de usuario con contraseña temporal (users.service.ts)
 *  - Canal EMAIL del módulo de notificaciones (notifications.service.ts)
 *
 * Se utiliza una cuenta de Gmail con «Contraseña de aplicación» (App Password):
 * SMTP_HOST=smtp.gmail.com, SMTP_PORT=465 (SSL), SMTP_USER=<cuenta de Gmail> y
 * SMTP_PASS=<contraseña de aplicación de 16 caracteres, SIN espacios>.
 *
 * Requisitos de Gmail:
 *  - La cuenta debe tener activada la verificación en 2 pasos.
 *  - La «Contraseña de aplicación» se genera en https://myaccount.google.com/apppasswords
 *    (no es la contraseña normal de la cuenta).
 *  - MAIL_FROM_EMAIL debe coincidir con SMTP_USER (o ser un alias autorizado), porque Gmail
 *    rechaza remitentes que no están vinculados a la cuenta autenticada.
 *
 * Limitación conocida: el plan Free de Render bloquea las conexiones SMTP salientes
 * (puertos 25/465/587), por lo que el envío funciona en local pero puede agotar el tiempo de
 * espera en producción. Si eso ocurre, cada envío devuelve `delivered: false` con el error
 * correspondiente y el flujo lo deja auditado (no rompe la petición del usuario).
 *
 * Si no hay credenciales, el servicio queda deshabilitado: cada envío se omite con un aviso y
 * la petición del usuario sigue funcionando (el correo no es un requisito para crear un
 * usuario o registrar una notificación).
 */
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  private readonly transporter: Transporter | null;
  private readonly fromEmail?: string;
  private readonly fromName: string;

  constructor(private readonly configService: ConfigService) {
    this.fromName = this.configService.get<string>('MAIL_FROM_NAME') ?? 'HISDATA';

    const smtpHost = this.configService.get<string>('SMTP_HOST')?.trim();
    const smtpPort = Number(this.configService.get<string>('SMTP_PORT') ?? 465);
    const smtpUser = this.configService.get<string>('SMTP_USER')?.trim();
    const smtpPass = this.configService.get<string>('SMTP_PASS');

    this.transporter =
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

    // Remitente: el configurado o, en su defecto, el propio usuario SMTP.
    this.fromEmail =
      this.configService.get<string>('MAIL_FROM_EMAIL')?.trim() || smtpUser || undefined;

    this.logConfiguration();
  }

  private logConfiguration(): void {
    if (!this.transporter) {
      this.logger.warn(
        'Correo no configurado (faltan SMTP_HOST/SMTP_USER/SMTP_PASS). Los correos ' +
          'transaccionales no se enviarán; se registrará un aviso por cada intento.',
      );
      return;
    }

    if (!this.fromEmail) {
      this.logger.warn(
        'MAIL_FROM_EMAIL no está definido: los correos transaccionales no se enviarán realmente.',
      );
      return;
    }

    this.logger.log(`Correo configurado vía SMTP — remitente: ${this.fromEmail}.`);

    // Comprobación de conectividad no bloqueante para dejar constancia de si las credenciales
    // SMTP funcionan. En el plan Free de Render los puertos SMTP suelen estar bloqueados.
    void this.transporter
      .verify()
      .then(() => this.logger.log('Conexión SMTP verificada correctamente.'))
      .catch((error: unknown) =>
        this.logger.warn(`No se pudo verificar la conexión SMTP: ${describeError(error)}.`),
      );
  }

  /** true cuando hay un transporte y un remitente configurados. */
  isConfigured(): boolean {
    return Boolean(this.transporter) && Boolean(this.fromEmail);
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

    return this.sendViaSmtp(input);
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

  private async sendViaSmtp(input: SendMailInput): Promise<MailDeliveryResult> {
    const transporter = this.transporter as Transporter;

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
