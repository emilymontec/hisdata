import { api } from './api';

export interface DashboardSummary {
  patients: number;
  appointmentsToday: number;
  bedsOccupied: number;
  pendingOrders: number;
}

/** Indicadores agregados del panel principal. Solo disponible para roles asistenciales/administrativos. */
export async function getDashboardSummary(): Promise<DashboardSummary> {
  const { data } = await api.get('/dashboard/resumen');
  return data;
}
