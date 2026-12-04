import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { AdmissionStatus } from '@prisma/client';
import { PrismaService } from '../../common/prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { CreateAdmissionDto } from './dto/create-admission.dto';
import { TransferDto } from './dto/transfer.dto';
import { CreateWardDto } from './dto/create-ward.dto';
import { CreateBedDto } from './dto/create-bed.dto';

@Injectable()
export class AdmissionsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
  ) {}

  async create(dto: CreateAdmissionDto, actorUserId: string) {
    if (dto.bedId) {
      await this.assertBedAvailable(dto.bedId);
    }

    const admission = await this.prisma.$transaction(async (tx) => {
      const created = await tx.admission.create({
        data: { patientId: dto.patientId, bedId: dto.bedId },
      });
      if (dto.bedId) {
        await tx.bed.update({ where: { id: dto.bedId }, data: { isOccupied: true } });
      }
      return created;
    });

    await this.auditService.record({
      actorUserId,
      action: 'ADMISSION_CREATE',
      entityType: 'Admission',
      entityId: admission.id,
    });

    return admission;
  }

  async transfer(admissionId: string, dto: TransferDto, actorUserId: string) {
    const admission = await this.getActiveOrFail(admissionId);
    await this.assertBedAvailable(dto.toBedId);

    const operations: any[] = [];
    if (admission.bedId) {
      operations.push(
        this.prisma.bed.update({ where: { id: admission.bedId }, data: { isOccupied: false } }),
      );
    }
    operations.push(
      this.prisma.bed.update({ where: { id: dto.toBedId }, data: { isOccupied: true } }),
      this.prisma.admission.update({
        where: { id: admission.id },
        data: { bedId: dto.toBedId, status: 'TRANSFERRED' },
      }),
      this.prisma.transfer.create({
        data: {
          admissionId: admission.id,
          fromBedId: admission.bedId,
          toBedId: dto.toBedId,
          reason: dto.reason,
        },
      }),
    );

    const results = await this.prisma.$transaction(operations);
    const transfer = results[results.length - 1];

    await this.auditService.record({
      actorUserId,
      action: 'ADMISSION_TRANSFER',
      entityType: 'Admission',
      entityId: admission.id,
    });

    return transfer;
  }

  async discharge(admissionId: string, actorUserId: string) {
    const admission = await this.getActiveOrFail(admissionId);

    const operations: any[] = [];
    if (admission.bedId) {
      operations.push(
        this.prisma.bed.update({ where: { id: admission.bedId }, data: { isOccupied: false } }),
      );
    }
    operations.push(
      this.prisma.admission.update({
        where: { id: admission.id },
        data: { status: 'DISCHARGED', dischargedAt: new Date() },
      }),
    );

    const results = await this.prisma.$transaction(operations);
    const updated = results[results.length - 1];

    await this.auditService.record({
      actorUserId,
      action: 'ADMISSION_DISCHARGE',
      entityType: 'Admission',
      entityId: admission.id,
    });

    return updated;
  }

  /** Camas marcadas como ocupadas (indicador agregado del panel). */
  async countOccupiedBeds() {
    return this.prisma.bed.count({ where: { isOccupied: true } });
  }

  async bedAvailability() {
    return this.prisma.ward.findMany({
      include: { beds: { orderBy: { code: 'asc' } } },
    });
  }

  /**
   * Listado de admisiones (para localizar la admisión activa de un paciente y,
   * desde ahí, abrir los módulos clínicos asociados, ej. Enfermería).
   */
  async list(filters: { patientId?: string; status?: AdmissionStatus }) {
    return this.prisma.admission.findMany({
      where: {
        patientId: filters.patientId || undefined,
        status: filters.status || undefined,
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
        bed: { include: { ward: true } },
      },
      orderBy: { admittedAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const admission = await this.prisma.admission.findUnique({
      where: { id },
      include: {
        patient: { select: { id: true, firstName: true, lastName: true } },
        bed: { include: { ward: true } },
      },
    });
    if (!admission) throw new NotFoundException('Admisión no encontrada.');
    return admission;
  }

  // ── Estructura física (administración) ─────────────────────────────────
  // CRUD simple de pabellones/camas. No modela sedes ni pisos como entidades propias
  // todavía (ver docs/gestion/decisiones-pendientes.md si se requiere ese nivel de detalle).

  async createWard(dto: CreateWardDto, actorUserId: string) {
    const ward = await this.prisma.ward.create({ data: { name: dto.name } });
    await this.auditService.record({
      actorUserId,
      action: 'WARD_CREATE',
      entityType: 'Ward',
      entityId: ward.id,
    });
    return ward;
  }

  async createBed(wardId: string, dto: CreateBedDto, actorUserId: string) {
    const ward = await this.prisma.ward.findUnique({ where: { id: wardId } });
    if (!ward) throw new NotFoundException('Pabellón no encontrado.');

    const bed = await this.prisma.bed.create({
      data: { wardId, code: dto.code },
    });

    await this.auditService.record({
      actorUserId,
      action: 'BED_CREATE',
      entityType: 'Bed',
      entityId: bed.id,
    });

    return bed;
  }

  async deleteBed(bedId: string, actorUserId: string) {
    const bed = await this.prisma.bed.findUnique({ where: { id: bedId } });
    if (!bed) throw new NotFoundException('Cama no encontrada.');
    if (bed.isOccupied) {
      throw new BadRequestException('No se puede eliminar una cama ocupada.');
    }

    await this.prisma.bed.delete({ where: { id: bedId } });

    await this.auditService.record({
      actorUserId,
      action: 'BED_DELETE',
      entityType: 'Bed',
      entityId: bedId,
    });
  }

  private async assertBedAvailable(bedId: string) {
    const bed = await this.prisma.bed.findUnique({ where: { id: bedId } });
    if (!bed) throw new NotFoundException('Cama no encontrada.');
    if (bed.isOccupied) throw new BadRequestException('La cama seleccionada ya está ocupada.');
  }

  private async getActiveOrFail(admissionId: string) {
    const admission = await this.prisma.admission.findUnique({ where: { id: admissionId } });
    if (!admission) throw new NotFoundException('Admisión no encontrada.');
    if (admission.status === 'DISCHARGED') {
      throw new BadRequestException('La admisión ya fue egresada.');
    }
    return admission;
  }
}
