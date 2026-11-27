import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { MailService } from '../../common/mail/mail.service';
import { AuditService } from '../audit/audit.service';
import { CreateNotificationDto } from './dto/create-notification.dto';

@Injectable()
export class NotificationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
    private readonly mailService: MailService,
  ) {}

  async create(dto: CreateNotificationDto, actorUserId: string) {
    if (!dto.recipientPatientId && !dto.recipientUserId) {
      throw new BadRequestException('Debe indicar un destinatario (paciente o usuario interno).');
    }

    const notification = await this.prisma.notification.create({
      data: {
        recipientPatientId: dto.recipientPatientId,
        recipientUserId: dto.recipientUserId,
        channel: dto.channel ?? 'IN_APP',
        title: dto.title,
        body: dto.body,
      },
    });

    // El canal EMAIL ahora envía realmente vía Mailjet (ver common/mail/mail.service.ts).
    // Si el destinatario no tiene correo registrado, o Mailjet no está configurado, el envío
    // se omite de forma segura (el registro IN_APP de la notificación ya quedó guardado).
    if (notification.channel === 'EMAIL') {
      const recipientEmail = dto.recipientUserId
        ? (await this.prisma.user.findUnique({ where: { id: dto.recipientUserId } }))?.email
        : (await this.prisma.patient.findUnique({ where: { id: dto.recipientPatientId } }))?.email;

      if (recipientEmail) {
        await this.mailService.send({
          to: recipientEmail,
          subject: dto.title,
          textPart: dto.body,
        });
      }
    }

    await this.auditService.record({
      actorUserId,
      action: 'NOTIFICATION_CREATE',
      entityType: 'Notification',
      entityId: notification.id,
    });

    return notification;
  }

  async findForUser(userId: string) {
    return this.prisma.notification.findMany({
      where: { recipientUserId: userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findForPatient(patientId: string) {
    return this.prisma.notification.findMany({
      where: { recipientPatientId: patientId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async markRead(id: string) {
    const notification = await this.prisma.notification.findUnique({ where: { id } });
    if (!notification) throw new NotFoundException('Notificación no encontrada.');
    return this.prisma.notification.update({ where: { id }, data: { readAt: new Date() } });
  }
}
