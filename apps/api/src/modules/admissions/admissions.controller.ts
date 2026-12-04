import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AdmissionStatus } from '@prisma/client';
import { AuthenticatedUser, CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { AdmissionsService } from './admissions.service';
import { CreateAdmissionDto } from './dto/create-admission.dto';
import { TransferDto } from './dto/transfer.dto';
import { CreateWardDto } from './dto/create-ward.dto';
import { CreateBedDto } from './dto/create-bed.dto';

@ApiTags('admissions')
@ApiBearerAuth()
@Controller('admissions')
export class AdmissionsController {
  constructor(private readonly admissionsService: AdmissionsService) {}

  @Roles('ADMIN', 'ADMINISTRATIVO', 'MEDICO')
  @Post()
  create(@Body() dto: CreateAdmissionDto, @CurrentUser() actor: AuthenticatedUser) {
    return this.admissionsService.create(dto, actor.id);
  }

  @Roles('ADMIN', 'ADMINISTRATIVO', 'MEDICO', 'ENFERMERIA')
  @Get()
  list(
    @Query('patientId') patientId?: string,
    @Query('status') status?: AdmissionStatus,
  ) {
    return this.admissionsService.list({ patientId, status });
  }

  @Roles('ADMIN', 'ADMINISTRATIVO', 'MEDICO', 'ENFERMERIA')
  @Get('camas/disponibilidad')
  bedAvailability() {
    return this.admissionsService.bedAvailability();
  }

  @Roles('ADMIN', 'ADMINISTRATIVO', 'MEDICO', 'ENFERMERIA')
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.admissionsService.findOne(id);
  }

  @Roles('ADMIN', 'ADMINISTRATIVO', 'MEDICO')
  @Patch(':id/traslado')
  transfer(
    @Param('id') id: string,
    @Body() dto: TransferDto,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.admissionsService.transfer(id, dto, actor.id);
  }

  @Roles('ADMIN', 'ADMINISTRATIVO', 'MEDICO')
  @Patch(':id/egreso')
  discharge(@Param('id') id: string, @CurrentUser() actor: AuthenticatedUser) {
    return this.admissionsService.discharge(id, actor.id);
  }

  // ── Estructura física (solo ADMIN) ──────────────────────────────────────

  @Roles('ADMIN')
  @Post('estructura/pabellones')
  createWard(@Body() dto: CreateWardDto, @CurrentUser() actor: AuthenticatedUser) {
    return this.admissionsService.createWard(dto, actor.id);
  }

  @Roles('ADMIN')
  @Post('estructura/pabellones/:wardId/camas')
  createBed(
    @Param('wardId') wardId: string,
    @Body() dto: CreateBedDto,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.admissionsService.createBed(wardId, dto, actor.id);
  }

  @Roles('ADMIN')
  @Delete('estructura/camas/:bedId')
  deleteBed(@Param('bedId') bedId: string, @CurrentUser() actor: AuthenticatedUser) {
    return this.admissionsService.deleteBed(bedId, actor.id);
  }
}
