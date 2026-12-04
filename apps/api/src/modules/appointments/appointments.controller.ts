import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthenticatedUser, CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { AppointmentsService } from './appointments.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { RescheduleAppointmentDto } from './dto/reschedule-appointment.dto';
import { CreateWaitlistEntryDto } from './dto/create-waitlist-entry.dto';

@ApiTags('appointments')
@ApiBearerAuth()
@Controller('appointments')
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) {}

  @Roles('ADMIN', 'ADMINISTRATIVO')
  @Post()
  create(@Body() dto: CreateAppointmentDto, @CurrentUser() actor: AuthenticatedUser) {
    return this.appointmentsService.create(dto, actor.id);
  }

  @Roles('ADMIN', 'ADMINISTRATIVO', 'MEDICO', 'ENFERMERIA')
  @Get('paciente/:patientId')
  byPatient(@Param('patientId') patientId: string) {
    return this.appointmentsService.findByPatient(patientId);
  }

  @Roles('ADMIN', 'ADMINISTRATIVO', 'MEDICO')
  @Get()
  listByRange(
    @Query('desde') desde: string,
    @Query('hasta') hasta: string,
    @Query('practitionerId') practitionerId: string | undefined,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    // Un médico solo consulta su propia agenda; administración puede ver todas
    // o filtrar por profesional.
    const filter = actor.roleCode === 'MEDICO' ? actor.id : practitionerId || undefined;
    return this.appointmentsService.findByRange(new Date(desde), new Date(hasta), filter);
  }

  @Roles('ADMIN', 'ADMINISTRATIVO', 'MEDICO')
  @Get('profesional/:practitionerId')
  byPractitioner(
    @Param('practitionerId') practitionerId: string,
    @Query('desde') desde: string,
    @Query('hasta') hasta: string,
  ) {
    return this.appointmentsService.findByPractitionerAndRange(
      practitionerId,
      new Date(desde),
      new Date(hasta),
    );
  }

  @Roles('ADMIN', 'ADMINISTRATIVO')
  @Patch(':id/cancelar')
  cancel(@Param('id') id: string, @CurrentUser() actor: AuthenticatedUser) {
    return this.appointmentsService.cancel(id, actor.id);
  }

  @Roles('ADMIN', 'ADMINISTRATIVO')
  @Patch(':id/reprogramar')
  reschedule(
    @Param('id') id: string,
    @Body() dto: RescheduleAppointmentDto,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.appointmentsService.reschedule(id, dto, actor.id);
  }

  @Roles('ADMIN', 'ADMINISTRATIVO', 'MEDICO')
  @Patch(':id/completar')
  complete(@Param('id') id: string, @CurrentUser() actor: AuthenticatedUser) {
    return this.appointmentsService.complete(id, actor.id);
  }

  // ── Lista de espera ─────────────────────────────────────────────────────

  @Roles('ADMIN', 'ADMINISTRATIVO', 'MEDICO')
  @Post('lista-espera')
  addToWaitlist(@Body() dto: CreateWaitlistEntryDto, @CurrentUser() actor: AuthenticatedUser) {
    return this.appointmentsService.addToWaitlist(dto, actor.id);
  }

  @Roles('ADMIN', 'ADMINISTRATIVO', 'MEDICO')
  @Get('lista-espera')
  listWaitlist() {
    return this.appointmentsService.listWaitlist();
  }

  @Roles('ADMIN', 'ADMINISTRATIVO')
  @Patch('lista-espera/:id/agendada')
  markWaitlistScheduled(@Param('id') id: string, @CurrentUser() actor: AuthenticatedUser) {
    return this.appointmentsService.removeFromWaitlist(id, 'SCHEDULED', actor.id);
  }

  @Roles('ADMIN', 'ADMINISTRATIVO')
  @Patch('lista-espera/:id/cancelar')
  cancelWaitlistEntry(@Param('id') id: string, @CurrentUser() actor: AuthenticatedUser) {
    return this.appointmentsService.removeFromWaitlist(id, 'CANCELLED', actor.id);
  }
}
