import { IsUUID } from 'class-validator';

export class RegisterEmergencyVisitDto {
  @IsUUID()
  patientId: string;
}
