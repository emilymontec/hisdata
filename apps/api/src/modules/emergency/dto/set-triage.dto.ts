import { IsEnum, IsOptional, IsString } from 'class-validator';

export enum TriageLevelDto {
  ROJO = 'ROJO',
  NARANJA = 'NARANJA',
  AMARILLO = 'AMARILLO',
  VERDE = 'VERDE',
  AZUL = 'AZUL',
}

export class SetTriageDto {
  // El nivel SIEMPRE lo asigna manualmente el profesional que hace el triage;
  // el sistema no calcula ni sugiere un nivel de forma automática.
  @IsEnum(TriageLevelDto)
  triageLevel: TriageLevelDto;

  @IsOptional()
  @IsString()
  triageNotes?: string;
}
