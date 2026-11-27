import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { AdmissionsService } from '../admissions/admissions.service';
import { RegisterEmergencyVisitDto } from './dto/register-visit.dto';
import { SetTriageDto } from './dto/set-triage.dto';
import { HospitalizeVisitDto } from './dto/hospitalize-visit.dto';

const ACTIVE_STATUSES = ['ESPERANDO_TRIAGE', 'ESPERANDO_ATENCION', 'EN_ATENCION'] as const;

// Orden de severidad SOLO para ordenar el tablero (no para decidir atención automáticamente).
const TRIAGE_ORDER: Record<string, number> = {
  ROJO: 0,
  NARANJA: 1,
  AMARILLO: 2,
  VERDE: 3,
  AZUL: 4,
};

@Injectable()
export class EmergencyService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
    private readonly admissionsService: AdmissionsService,
  ) {}

  async registerVisit(dto: RegisterEmergencyVisitDto, registeredById: string) {
    const visit = await this.prisma.emergencyVisit.create({
      data: { patientId: dto.patientId, registeredById },
    });

    await this.auditService.record({
      actorUserId: registeredById,
      action: 'EMERGENCY_VISIT_REGISTER',
      entityType: 'EmergencyVisit',
      entityId: visit.id,
    });

    return visit;
  }

  async setTriage(id: string, dto: SetTriageDto, triagedById: string) {
    const visit = await this.getActiveOrFail(id);

    const updated = await this.prisma.emergencyVisit.update({
      where: { id: visit.id },
      data: {
        triageLevel: dto.triageLevel,
        triageNotes: dto.triageNotes,
        triagedById,
        status: 'ESPERANDO_ATENCION',
      },
    });

    await this.auditService.record({
      actorUserId: triagedById,
      action: 'EMERGENCY_TRIAGE_SET',
      entityType: 'EmergencyVisit',
      entityId: id,
      metadata: { nivel: dto.triageLevel },
    });

    return updated;
  }

  async startAttention(id: string, actorUserId: string) {
    const visit = await this.getActiveOrFail(id);
    if (!visit.triageLevel) {
      throw new BadRequestException('No se puede iniciar la atención sin haber hecho el triage.');
    }

    const updated = await this.prisma.emergencyVisit.update({
      where: { id: visit.id },
      data: { status: 'EN_ATENCION' },
    });

    await this.auditService.record({
      actorUserId,
      action: 'EMERGENCY_ATTENTION_START',
      entityType: 'EmergencyVisit',
      entityId: id,
    });

    return updated;
  }

  async discharge(id: string, actorUserId: string) {
    const visit = await this.getActiveOrFail(id);

    const updated = await this.prisma.emergencyVisit.update({
      where: { id: visit.id },
      data: { status: 'EGRESADO', dischargedAt: new Date() },
    });

    await this.auditService.record({
      actorUserId,
      action: 'EMERGENCY_DISCHARGE',
      entityType: 'EmergencyVisit',
      entityId: id,
    });

    return updated;
  }

  async hospitalize(id: string, dto: HospitalizeVisitDto, actorUserId: string) {
    const visit = await this.getActiveOrFail(id);

    const admission = await this.admissionsService.create(
      { patientId: visit.patientId, bedId: dto.bedId },
      actorUserId,
    );

    const updated = await this.prisma.emergencyVisit.update({
      where: { id: visit.id },
      data: { status: 'HOSPITALIZADO', admissionId: admission.id },
    });

    await this.auditService.record({
      actorUserId,
      action: 'EMERGENCY_TO_ADMISSION',
      entityType: 'EmergencyVisit',
      entityId: id,
      metadata: { admissionId: admission.id },
    });

    return updated;
  }

  async board() {
    const visits = await this.prisma.emergencyVisit.findMany({
      where: { status: { in: [...ACTIVE_STATUSES] } },
      include: { patient: true },
    });

    // Orden: nivel de triage (ya asignado manualmente) y, dentro del mismo nivel, quien
    // lleva más tiempo esperando. Sin triage asignado, van al final (esperando clasificación).
    return visits.sort((a, b) => {
      const levelA = a.triageLevel ? TRIAGE_ORDER[a.triageLevel] : 99;
      const levelB = b.triageLevel ? TRIAGE_ORDER[b.triageLevel] : 99;
      if (levelA !== levelB) return levelA - levelB;
      return a.arrivalAt.getTime() - b.arrivalAt.getTime();
    });
  }

  private async getActiveOrFail(id: string) {
    const visit = await this.prisma.emergencyVisit.findUnique({ where: { id } });
    if (!visit) throw new NotFoundException('Visita de urgencias no encontrada.');
    if (!ACTIVE_STATUSES.includes(visit.status as any)) {
      throw new BadRequestException('La visita ya no está activa.');
    }
    return visit;
  }
}
