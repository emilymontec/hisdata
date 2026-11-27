import { IsDateString, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateCarePlanItemDto {
  @IsUUID()
  admissionId: string;

  @IsString()
  description: string;

  @IsOptional()
  @IsDateString()
  scheduledFor?: string;
}
