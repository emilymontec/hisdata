import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthenticatedUser, CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { CreateNursingNoteDto } from './dto/create-nursing-note.dto';
import { CreateCarePlanItemDto } from './dto/create-care-plan-item.dto';
import { CreateMedicationAdministrationDto } from './dto/create-medication-administration.dto';
import { NursingService } from './nursing.service';

@ApiTags('nursing')
@ApiBearerAuth()
@Controller('nursing-notes')
export class NursingController {
  constructor(private readonly nursingService: NursingService) {}

  @Roles('ENFERMERIA', 'MEDICO')
  @Post()
  create(@Body() dto: CreateNursingNoteDto, @CurrentUser() actor: AuthenticatedUser) {
    return this.nursingService.createNote(dto, actor.id);
  }

  @Roles('ENFERMERIA', 'MEDICO', 'ADMIN')
  @Get('admision/:admissionId')
  byAdmission(@Param('admissionId') admissionId: string) {
    return this.nursingService.findByAdmission(admissionId);
  }

  @Roles('ENFERMERIA', 'MEDICO')
  @Post('plan-cuidados')
  createCarePlanItem(
    @Body() dto: CreateCarePlanItemDto,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.nursingService.createCarePlanItem(dto, actor.id);
  }

  @Roles('ENFERMERIA', 'MEDICO', 'ADMIN')
  @Get('plan-cuidados')
  carePlanByAdmission(@Query('admissionId') admissionId: string) {
    return this.nursingService.findCarePlanByAdmission(admissionId);
  }

  @Roles('ENFERMERIA', 'MEDICO')
  @Patch('plan-cuidados/:id/completar')
  completeCarePlanItem(@Param('id') id: string, @CurrentUser() actor: AuthenticatedUser) {
    return this.nursingService.completeCarePlanItem(id, actor.id);
  }

  @Roles('ENFERMERIA', 'MEDICO')
  @Post('administraciones')
  createMedicationAdministration(
    @Body() dto: CreateMedicationAdministrationDto,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.nursingService.createMedicationAdministration(dto, actor.id);
  }

  @Roles('ENFERMERIA', 'MEDICO', 'ADMIN')
  @Get('administraciones')
  medicationAdministrationsByAdmission(@Query('admissionId') admissionId: string) {
    return this.nursingService.findMedicationAdministrationsByAdmission(admissionId);
  }

  @Roles('ENFERMERIA', 'MEDICO', 'ADMIN')
  @Get('items-prescripcion')
  prescriptionItemsByAdmission(@Query('admissionId') admissionId: string) {
    return this.nursingService.listPrescriptionItemsByAdmission(admissionId);
  }
}
