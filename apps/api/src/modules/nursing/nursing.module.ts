import { Module } from '@nestjs/common';
import { AuditModule } from '../audit/audit.module';
import { AdmissionsModule } from '../admissions/admissions.module';
import { PrescriptionsModule } from '../prescriptions/prescriptions.module';
import { NursingController } from './nursing.controller';
import { NursingService } from './nursing.service';

@Module({
  imports: [AuditModule, AdmissionsModule, PrescriptionsModule],
  controllers: [NursingController],
  providers: [NursingService],
  exports: [NursingService],
})
export class NursingModule {}
