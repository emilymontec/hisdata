import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { AdmissionsService } from '../admissions/admissions.service';
import { PrescriptionsService } from '../prescriptions/prescriptions.service';
import { CreateNursingNoteDto } from './dto/create-nursing-note.dto';
import { CreateCarePlanItemDto } from './dto/create-care-plan-item.dto';
import { CreateMedicationAdministrationDto } from './dto/create-medication-administration.dto';

@Injectable()
export class NursingService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
    private readonly admissionsService: AdmissionsService,
    private readonly prescriptionsService: PrescriptionsService,
  ) {}

  async createNote(dto: CreateNursingNoteDto, authorId: string) {
    const note = await this.prisma.nursingNote.create({
      data: {
        admissionId: dto.admissionId,
        authorId,
        observation: dto.observation,
        vitalSigns: dto.vitalSigns as any,
      },
    });

    await this.auditService.record({
      actorUserId: authorId,
      action: 'NURSING_NOTE_CREATE',
      entityType: 'NursingNote',
      entityId: note.id,
    });

    return note;
  }

  async findByAdmission(admissionId: string) {
    return this.prisma.nursingNote.findMany({
      where: { admissionId },
      orderBy: { createdAt: 'desc' },
    });
  }

  // ── Kardex / plan de cuidados ──────────────────────────────────────────
  // Lista de tareas del turno asociadas a una admisión. Es un registro de tareas,
  // no un plan de cuidados clínico estructurado (eso requiere validación con enfermería).

  async createCarePlanItem(dto: CreateCarePlanItemDto, createdById: string) {
    const item = await this.prisma.carePlanItem.create({
      data: {
        admissionId: dto.admissionId,
        description: dto.description,
        scheduledFor: dto.scheduledFor ? new Date(dto.scheduledFor) : undefined,
        createdById,
      },
    });

    await this.auditService.record({
      actorUserId: createdById,
      action: 'CARE_PLAN_ITEM_CREATE',
      entityType: 'CarePlanItem',
      entityId: item.id,
    });

    return item;
  }

  async findCarePlanByAdmission(admissionId: string) {
    return this.prisma.carePlanItem.findMany({
      where: { admissionId },
      orderBy: [{ status: 'asc' }, { scheduledFor: 'asc' }],
    });
  }

  async completeCarePlanItem(id: string, completedById: string) {
    const item = await this.prisma.carePlanItem.findUnique({ where: { id } });
    if (!item) throw new NotFoundException('Tarea no encontrada.');

    const updated = await this.prisma.carePlanItem.update({
      where: { id },
      data: { status: 'COMPLETADA', completedById, completedAt: new Date() },
    });

    await this.auditService.record({
      actorUserId: completedById,
      action: 'CARE_PLAN_ITEM_COMPLETE',
      entityType: 'CarePlanItem',
      entityId: id,
    });

    return updated;
  }

  // ── Administración de medicamentos (MAR) ───────────────────────────────
  // Registra que una dosis YA DISPENSADA por farmacia fue administrada al paciente.
  // No calcula dosis, horarios ni interacciones: solo deja constancia del hecho.

  async createMedicationAdministration(
    dto: CreateMedicationAdministrationDto,
    administeredById: string,
  ) {
    const record = await this.prisma.medicationAdministration.create({
      data: {
        prescriptionItemId: dto.prescriptionItemId,
        admissionId: dto.admissionId,
        administeredById,
        notes: dto.notes,
      },
    });

    await this.auditService.record({
      actorUserId: administeredById,
      action: 'MEDICATION_ADMINISTRATION_CREATE',
      entityType: 'MedicationAdministration',
      entityId: record.id,
    });

    return record;
  }

  /**
   * Ítems de prescripción activos del paciente de una admisión, para el selector
   * del registro MAR. Se apoya en los servicios de Admisiones y Prescripciones:
   * este módulo no consulta sus tablas directamente.
   */
  async listPrescriptionItemsByAdmission(admissionId: string) {
    const admission = await this.admissionsService.findOne(admissionId);
    const prescriptions = await this.prescriptionsService.findByPatient(admission.patientId);

    return prescriptions
      .filter((prescription) => prescription.status === 'ACTIVE')
      .flatMap((prescription) =>
        prescription.items.map((item) => ({
          id: item.id,
          prescriptionId: prescription.id,
          medicationName: item.medication?.name ?? item.freeTextDrug ?? 'Medicamento',
          dosageInstructions: item.dosageInstructions,
        })),
      );
  }

  async findMedicationAdministrationsByAdmission(admissionId: string) {
    return this.prisma.medicationAdministration.findMany({
      where: { admissionId },
      include: { prescriptionItem: { include: { medication: true } } },
      orderBy: { administeredAt: 'desc' },
    });
  }
}
