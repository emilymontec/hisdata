import { IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateMedicationAdministrationDto {
  @IsUUID()
  prescriptionItemId: string;

  @IsOptional()
  @IsUUID()
  admissionId?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
