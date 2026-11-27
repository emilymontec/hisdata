import { IsOptional, IsUUID } from 'class-validator';

export class HospitalizeVisitDto {
  @IsOptional()
  @IsUUID()
  bedId?: string;
}
