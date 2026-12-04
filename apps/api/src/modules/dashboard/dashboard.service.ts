import { Injectable } from '@nestjs/common';
import { AdmissionsService } from '../admissions/admissions.service';
import { AppointmentsService } from '../appointments/appointments.service';
import { OrdersService } from '../orders/orders.service';
import { PatientsService } from '../patients/patients.service';

export interface DashboardSummary {
  patients: number;
  appointmentsToday: number;
  bedsOccupied: number;
  pendingOrders: number;
}

/**
 * Indicadores agregados del panel principal.
 *
 * No consulta tablas directamente: obtiene cada dato a través del servicio del módulo
 * correspondiente, respetando la regla de que ningún módulo accede a las tablas de otro.
 * Son solo conteos: no implementan reglas clínicas ni tarifarias.
 */
@Injectable()
export class DashboardService {
  constructor(
    private readonly patientsService: PatientsService,
    private readonly appointmentsService: AppointmentsService,
    private readonly admissionsService: AdmissionsService,
    private readonly ordersService: OrdersService,
  ) {}

  async summary(): Promise<DashboardSummary> {
    const [patients, appointmentsToday, bedsOccupied, pendingOrders] = await Promise.all([
      this.patientsService.countRegistered(),
      this.appointmentsService.countToday(),
      this.admissionsService.countOccupiedBeds(),
      this.ordersService.countPending(),
    ]);

    return { patients, appointmentsToday, bedsOccupied, pendingOrders };
  }
}
