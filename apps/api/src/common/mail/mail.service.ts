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
  /** true cuando faltan las credenciales o el remitente, o el envío no se intentó. */
  skipped: boolean;
  statusCode?: number;
  error?: string;
}

function describeFailure(error: unknown): string {
  const candidate = error as {
    responseCode?: number;
    code?: string;
    response?: string;
    message?: string;
  };

  return (
    candidate.response ??
    candidate.message ??
    (candidate.code ? `Código SMTP ${candidate.code}` : 'Error desconocido del servidor de correo')
  );
}

/**
 * Envío transaccional de correo vía SMTP (nodemailer), usado por:
 *  - Restablecimiento de contraseña (auth.service.ts)
 *  - Código de verificación / segundo factor (auth.service.ts)
 *  - Creación de usuario con contraseña temporal (users.service.ts)
 *  - Canal EMAIL del módulo de notificaciones (notifications.service.ts)
 *
 * Requiere SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM_EMAIL y MAIL_FROM_NAME.
 * Para Gmail se usa smtp.gmail.com:465 con una "Contraseña de aplicación" (requiere que la
 * cuenta tenga activada la verificación en 2 pasos). Enviar directamente desde la cuenta de
 * Gmail hace que SPF/DKIM pasen como Google, evitando que los correos caigan en spam — algo
 * que sí ocurre al enviar desde un remitente @gmail.com a través de un tercero.
 */
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly transporter: Transporter | null;
  private readonly fromEmail?: string;
  private readonly fromName: string;

  constructor(private readonly configService: ConfigService) {
    const host = this.configService.get<string>('SMTP_HOST');
    const port = Number(this.configService.get<string>('SMTP_PORT') ?? 465);
    const user = this.configService.get<string>('SMTP_USER');
    const pass = this.configService.get<string>('SMTP_PASS');
    this.fromEmail = this.configService.get<string>('MAIL_FROM_EMAIL') ?? user;
    this.fromName = this.configService.get<string>('MAIL_FROM_NAME') ?? 'HISDATA';

    this.transporter =
      host && user && pass
        ? nodemailer.createTransport({
            host,
            port,
            secure: port === 465,
            auth: { user, pass },
          })
        : null;

    if (!this.transporter) {
      this.logger.warn(
        'SMTP no está configurado (faltan SMTP_HOST/SMTP_USER/SMTP_PASS). ' +
          'Los correos transaccionales no se enviarán realmente; se registrará un aviso por cada intento.',
      );
    } else if (!this.fromEmail) {
      this.logger.warn(
        'MAIL_FROM_EMAIL no está definido: los correos transaccionales no se enviarán realmente.',
      );
    }
  }

  /** true cuando hay credenciales y remitente configurados. */
  isConfigured(): boolean {
    return Boolean(this.transporter && this.fromEmail);
  }

  async send(input: SendMailInput): Promise<MailDeliveryResult> {
    if (!this.transporter || !this.fromEmail) {
      // No se registra el contenido del correo (puede incluir tokens o datos personales),
      // solo el hecho de que un envío fue omitido por falta de configuración.
      this.logger.warn(`Envío de correo omitido (SMTP no configurado) — asunto: "${input.subject}"`);
      return {
        delivered: false,
        skipped: true,
        error: 'SMTP no está configurado (credenciales o remitente ausentes).',
      };
    }

    try {
      const info = await this.transporter.sendMail({
        from: { name: this.fromName, address: this.fromEmail },
        to: input.toName ? { name: input.toName, address: input.to } : input.to,
        subject: input.subject,
        text: input.textPart,
        html: input.htmlPart ?? `<p>${input.textPart}</p>`,
      });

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
      // Nunca se deja caer la petición original del usuario por un fallo del servidor de correo;
      // se registra el mensaje técnico (sin datos sensibles) para diagnósticos.
      const message = describeFailure(error);
      this.logger.error(
        `Fallo al enviar correo vía SMTP (asunto: "${input.subject}"): ${message}. ` +
          'Revisa SMTP_HOST/SMTP_PORT/SMTP_USER/SMTP_PASS y que la contraseña de aplicación sea válida.',
      );

      return { delivered: false, skipped: false, error: message };
    }
  }
}
