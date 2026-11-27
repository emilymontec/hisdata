import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Mailjet from 'node-mailjet';

export interface SendMailInput {
  to: string;
  toName?: string;
  subject: string;
  textPart: string;
  htmlPart?: string;
}

/**
 * Envío transaccional de correo vía Mailjet (https://www.mailjet.com), usado por:
 *  - Restablecimiento de contraseña (auth.service.ts)
 *  - Código de verificación / segundo factor (auth.service.ts)
 *  - Creación de usuario con contraseña temporal (users.service.ts)
 *  - Canal EMAIL del módulo de notificaciones (notifications.service.ts)
 *
 * Requiere las variables de entorno MAILJET_API_KEY, MAILJET_API_SECRET,
 * MAILJET_FROM_EMAIL y MAILJET_FROM_NAME (ver .env.example). Si no están configuradas
 * (por ejemplo en desarrollo local sin cuenta de Mailjet), el servicio NO lanza una
 * excepción: registra un aviso técnico y continúa, para no bloquear el flujo de la
 * aplicación por falta de un proveedor externo configurado.
 */
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly client: ReturnType<typeof Mailjet.apiConnect> | null;
  private readonly fromEmail?: string;
  private readonly fromName?: string;

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get<string>('MAILJET_API_KEY');
    const apiSecret = this.configService.get<string>('MAILJET_API_SECRET');
    this.fromEmail = this.configService.get<string>('MAILJET_FROM_EMAIL');
    this.fromName = this.configService.get<string>('MAILJET_FROM_NAME') ?? 'HISDATA';

    this.client = apiKey && apiSecret ? Mailjet.apiConnect(apiKey, apiSecret) : null;

    if (!this.client) {
      this.logger.warn(
        'Mailjet no está configurado (faltan MAILJET_API_KEY/MAILJET_API_SECRET). ' +
          'Los correos transaccionales no se enviarán realmente; se registrará un aviso por cada intento.',
      );
    }
  }

  async send(input: SendMailInput): Promise<void> {
    if (!this.client || !this.fromEmail) {
      // No se registra el contenido del correo (puede incluir tokens o datos personales),
      // solo el hecho de que un envío fue omitido por falta de configuración.
      this.logger.warn(`Envío de correo omitido (Mailjet no configurado) — asunto: "${input.subject}"`);
      return;
    }

    try {
      await this.client.post('send', { version: 'v3.1' }).request({
        Messages: [
          {
            From: { Email: this.fromEmail, Name: this.fromName },
            To: [{ Email: input.to, Name: input.toName ?? input.to }],
            Subject: input.subject,
            TextPart: input.textPart,
            HTMLPart: input.htmlPart ?? `<p>${input.textPart}</p>`,
          },
        ],
      });
    } catch (error) {
      // Nunca se deja caer la petición original del usuario por un fallo del proveedor de correo;
      // se registra el error técnico (sin datos sensibles) para que operaciones lo investigue.
      this.logger.error(
        `Fallo al enviar correo vía Mailjet (asunto: "${input.subject}"): ${
          error instanceof Error ? error.message : 'error desconocido'
        }`,
      );
    }
  }
}
