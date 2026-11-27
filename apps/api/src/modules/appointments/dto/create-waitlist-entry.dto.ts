import { IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateWaitlistEntryDto {
  @IsUUID()
  patientId: string;

  @IsOptional()
  @IsUUID()
  practitionerId?: string;

  @IsOptional()
  @IsString()
  reason?: string;
}
