import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { RescheduleAppointmentDto } from './dto/reschedule-appointment.dto';
import { CreateWaitlistEntryDto } from './dto/create-waitlist-entry.dto';

@Injectable()
export class AppointmentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
  ) {}

  async create(dto: CreateAppointmentDto, actorUserId: string) {
    const startsAt = new Date(dto.startsAt);
    const endsAt = new Date(dto.endsAt);
    if (endsAt <= startsAt) {
      throw new BadRequestException('La hora de fin debe ser posterior a la hora de inicio.');
    }

    await this.assertNoOverlap(dto.practitionerId, startsAt, endsAt);

    const appointment = await this.prisma.appointment.create({
      data: {
        patientId: dto.patientId,
        practitionerId: dto.practitionerId,
        startsAt,
        endsAt,
        reason: dto.reason,
      },
    });

    await this.auditService.record({
      actorUserId,
      action: 'APPOINTMENT_CREATE',
      entityType: 'Appointment',
      entityId: appointment.id,
    });

    return appointment;
  }

  async findByPatient(patientId: string) {
    return this.prisma.appointment.findMany({
      where: { patientId },
      orderBy: { startsAt: 'desc' },
    });
  }

  async findByPractitionerAndRange(practitionerId: string, from: Date, to: Date) {
    return this.prisma.appointment.findMany({
      where: { practitionerId, startsAt: { gte: from }, endsAt: { lte: to } },
      orderBy: { startsAt: 'asc' },
    });
  }

  /**
   * Agenda por rango. Sin `practitionerId` devuelve todas las citas del rango
   * (útil para administración); con `practitionerId` filtra por profesional.
   * Incluye datos mínimos del paciente y del profesional para el tablero.
   */
  async findByRange(from: Date, to: Date, practitionerId?: string) {
    return this.prisma.appointment.findMany({
      where: {
        practitionerId: practitionerId || undefined,
        startsAt: { gte: from },
        endsAt: { lte: to },
      },
      include: {
        patient: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            documentType: true,
            documentNumber: true,
          },
        },
        practitioner: { select: { id: true, firstName: true, lastName: true } },
      },
      orderBy: { startsAt: 'asc' },
    });
  }

  /** Citas agendadas para el día actual (indicador agregado del panel). */
  async countToday() {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setHours(23, 59, 59, 999);
    return this.prisma.appointment.count({
      where: { startsAt: { gte: start, lte: end } },
    });
  }

  async cancel(id: string, actorUserId: string) {
    const appointment = await this.getOrFail(id);
    const updated = await this.prisma.appointment.update({
      where: { id: appointment.id },
      data: { status: 'CANCELLED' },
    });

    await this.auditService.record({
      actorUserId,
      action: 'APPOINTMENT_CANCEL',
      entityType: 'Appointment',
      entityId: id,
    });

    return updated;
  }

  async reschedule(id: string, dto: RescheduleAppointmentDto, actorUserId: string) {
    const original = await this.getOrFail(id);
    const newStartsAt = new Date(dto.newStartsAt);
    const newEndsAt = new Date(dto.newEndsAt);

    if (newEndsAt <= newStartsAt) {
      throw new BadRequestException('La hora de fin debe ser posterior a la hora de inicio.');
    }
    await this.assertNoOverlap(original.practitionerId, newStartsAt, newEndsAt, original.id);

    const [, newAppointment] = await this.prisma.$transaction([
      this.prisma.appointment.update({
        where: { id: original.id },
        data: { status: 'RESCHEDULED' },
      }),
      this.prisma.appointment.create({
        data: {
          patientId: original.patientId,
          practitionerId: original.practitionerId,
          startsAt: newStartsAt,
          endsAt: newEndsAt,
          reason: original.reason,
          rescheduledFromId: original.id,
        },
      }),
    ]);

    await this.auditService.record({
      actorUserId,
      action: 'APPOINTMENT_RESCHEDULE',
      entityType: 'Appointment',
      entityId: original.id,
      metadata: { nuevaCitaId: newAppointment.id },
    });

    return newAppointment;
  }

  async complete(id: string, actorUserId: string) {
    const appointment = await this.getOrFail(id);
    const updated = await this.prisma.appointment.update({
      where: { id: appointment.id },
      data: { status: 'COMPLETED' },
    });

    await this.auditService.record({
      actorUserId,
      action: 'APPOINTMENT_COMPLETE',
      entityType: 'Appointment',
      entityId: id,
    });

    return updated;
  }

  // ── Lista de espera ─────────────────────────────────────────────────────
  // Cola simple sin priorización automática: el orden mostrado es por fecha de
  // solicitud (FIFO); cualquier priorización clínica queda a criterio del personal
  // administrativo/médico al momento de agendar desde esta lista.

  async addToWaitlist(dto: CreateWaitlistEntryDto, requestedById: string) {
    const entry = await this.prisma.appointmentWaitlistEntry.create({
      data: {
        patientId: dto.patientId,
        practitionerId: dto.practitionerId,
        reason: dto.reason,
        requestedById,
      },
    });

    await this.auditService.record({
      actorUserId: requestedById,
      action: 'WAITLIST_ENTRY_CREATE',
      entityType: 'AppointmentWaitlistEntry',
      entityId: entry.id,
    });

    return entry;
  }

  async listWaitlist() {
    return this.prisma.appointmentWaitlistEntry.findMany({
      where: { status: 'WAITING' },
      include: { patient: true },
      orderBy: { createdAt: 'asc' },
    });
  }

  async removeFromWaitlist(id: string, status: 'SCHEDULED' | 'CANCELLED', actorUserId: string) {
    const entry = await this.prisma.appointmentWaitlistEntry.findUnique({ where: { id } });
    if (!entry) throw new NotFoundException('Registro de lista de espera no encontrado.');

    const updated = await this.prisma.appointmentWaitlistEntry.update({
      where: { id },
      data: { status },
    });

    await this.auditService.record({
      actorUserId,
      action: status === 'SCHEDULED' ? 'WAITLIST_ENTRY_SCHEDULED' : 'WAITLIST_ENTRY_CANCEL',
      entityType: 'AppointmentWaitlistEntry',
      entityId: id,
    });

    return updated;
  }

  private async getOrFail(id: string) {
    const appointment = await this.prisma.appointment.findUnique({ where: { id } });
    if (!appointment) throw new NotFoundException('Cita no encontrada.');
    return appointment;
  }

  private async assertNoOverlap(
    practitionerId: string,
    startsAt: Date,
    endsAt: Date,
    excludeAppointmentId?: string,
  ) {
    const overlapping = await this.prisma.appointment.findFirst({
      where: {
        practitionerId,
        id: excludeAppointmentId ? { not: excludeAppointmentId } : undefined,
        status: { in: ['SCHEDULED', 'CONFIRMED'] },
        startsAt: { lt: endsAt },
        endsAt: { gt: startsAt },
      },
    });
    if (overlapping) {
      throw new BadRequestException('El profesional ya tiene una cita en ese horario.');
    }
  }
}
