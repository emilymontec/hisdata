import { IsDateString, IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';

export enum CertificateTypeDto {
  CONSTANCIA_ATENCION = 'CONSTANCIA_ATENCION',
  REMISION = 'REMISION',
  INCAPACIDAD = 'INCAPACIDAD',
  CONSENTIMIENTO_INFORMADO = 'CONSENTIMIENTO_INFORMADO',
  EPICRISIS = 'EPICRISIS',
  OTRO = 'OTRO',
}

export class CreateCertificateDto {
  @IsUUID()
  patientId: string;

  @IsEnum(CertificateTypeDto)
  type: CertificateTypeDto;

  @IsString()
  content: string;

  @IsOptional()
  @IsString()
  documentUrl?: string;

  // Solo aplican cuando type = CONSENTIMIENTO_INFORMADO. Esto registra una ACEPTACIÓN
  // (nombre de quien acepta + marca de tiempo), no una firma electrónica con validez legal
  // plena (ver docs/gestion/decisiones-pendientes.md).
  @IsOptional()
  @IsString()
  patientAcceptedByName?: string;

  @IsOptional()
  @IsDateString()
  patientAcceptedAt?: string;
}
