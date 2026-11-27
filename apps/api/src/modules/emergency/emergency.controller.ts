import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthenticatedUser, CurrentUser } from '../../common/decorators/current-user.decorator';
import { Roles } from '../../common/decorators/roles.decorator';
import { EmergencyService } from './emergency.service';
import { RegisterEmergencyVisitDto } from './dto/register-visit.dto';
import { SetTriageDto } from './dto/set-triage.dto';
import { HospitalizeVisitDto } from './dto/hospitalize-visit.dto';

@ApiTags('emergency')
@ApiBearerAuth()
@Controller('emergency')
export class EmergencyController {
  constructor(private readonly emergencyService: EmergencyService) {}

  @Roles('ADMIN', 'ADMINISTRATIVO', 'ENFERMERIA', 'MEDICO')
  @Post('visitas')
  registerVisit(
    @Body() dto: RegisterEmergencyVisitDto,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.emergencyService.registerVisit(dto, actor.id);
  }

  @Roles('ADMIN', 'ADMINISTRATIVO', 'ENFERMERIA', 'MEDICO')
  @Get('visitas/tablero')
  board() {
    return this.emergencyService.board();
  }

  @Roles('ENFERMERIA', 'MEDICO')
  @Patch('visitas/:id/triage')
  setTriage(
    @Param('id') id: string,
    @Body() dto: SetTriageDto,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.emergencyService.setTriage(id, dto, actor.id);
  }

  @Roles('MEDICO')
  @Patch('visitas/:id/iniciar-atencion')
  startAttention(@Param('id') id: string, @CurrentUser() actor: AuthenticatedUser) {
    return this.emergencyService.startAttention(id, actor.id);
  }

  @Roles('MEDICO')
  @Patch('visitas/:id/egreso')
  discharge(@Param('id') id: string, @CurrentUser() actor: AuthenticatedUser) {
    return this.emergencyService.discharge(id, actor.id);
  }

  @Roles('MEDICO', 'ADMIN')
  @Patch('visitas/:id/hospitalizar')
  hospitalize(
    @Param('id') id: string,
    @Body() dto: HospitalizeVisitDto,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.emergencyService.hospitalize(id, dto, actor.id);
  }
}
