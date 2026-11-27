import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';

/**
 * Catálogos de referencia para búsqueda asistida (CIE-10 diagnósticos, CUPS procedimientos).
 * El conjunto cargado por `prisma/seed.ts` es reducido y de ejemplo — NO el catálogo oficial
 * completo. No se usa para validar obligatoriamente los campos de texto libre existentes en
 * Diagnosis/MedicalOrder (ver docs/gestion/decisiones-pendientes.md).
 */
@Injectable()
export class CatalogsService {
  constructor(private readonly prisma: PrismaService) {}

  async searchDiagnoses(query: string) {
    return this.prisma.diagnosisCatalogEntry.findMany({
      where: query
        ? {
            OR: [
              { code: { contains: query, mode: 'insensitive' } },
              { description: { contains: query, mode: 'insensitive' } },
            ],
          }
        : undefined,
      orderBy: { code: 'asc' },
      take: 20,
    });
  }

  async searchProcedures(query: string) {
    return this.prisma.procedureCatalogEntry.findMany({
      where: query
        ? {
            OR: [
              { code: { contains: query, mode: 'insensitive' } },
              { description: { contains: query, mode: 'insensitive' } },
            ],
          }
        : undefined,
      orderBy: { code: 'asc' },
      take: 20,
    });
  }
}
