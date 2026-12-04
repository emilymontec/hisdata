import { api } from './api';

export interface AppointmentPatient {
  id: string;
  firstName: string;
  lastName: string;
  documentType: string;
  documentNumber: string;
}

export interface AppointmentPractitioner {
  id: string;
  firstName: string;
  lastName: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  practitionerId: string;
  startsAt: string;
  endsAt: string;
  status: string;
  reason?: string;
  patient?: AppointmentPatient;
  practitioner?: AppointmentPractitioner;
}

export interface CreateAppointmentInput {
  patientId: string;
  practitionerId: string;
  startsAt: string;
  endsAt: string;
  reason?: string;
}

export async function listAppointmentsByPatient(patientId: string): Promise<Appointment[]> {
  const { data } = await api.get(`/appointments/paciente/${patientId}`);
  return data;
}

export async function createAppointment(input: CreateAppointmentInput): Promise<Appointment> {
  const { data } = await api.post('/appointments', input);
  return data;
}

export async function cancelAppointment(id: string): Promise<Appointment> {
  const { data } = await api.patch(`/appointments/${id}/cancelar`);
  return data;
}

export async function rescheduleAppointment(
  id: string,
  input: { newStartsAt: string; newEndsAt: string },
): Promise<Appointment> {
  const { data } = await api.patch(`/appointments/${id}/reprogramar`, input);
  return data;
}

export async function completeAppointment(id: string): Promise<Appointment> {
  const { data } = await api.patch(`/appointments/${id}/completar`);
  return data;
}

export async function listAppointmentsByPractitioner(
  practitionerId: string,
  desde: string,
  hasta: string,
): Promise<Appointment[]> {
  const { data } = await api.get(`/appointments/profesional/${practitionerId}`, {
    params: { desde, hasta },
  });
  return data;
}

export async function listAppointmentsByRange(
  desde: string,
  hasta: string,
  practitionerId?: string,
): Promise<Appointment[]> {
  const { data } = await api.get('/appointments', {
    params: { desde, hasta, practitionerId: practitionerId || undefined },
  });
  return data;
}

// ── Lista de espera ────────────────────────────────────────────────────────

export interface WaitlistEntry {
  id: string;
  patientId: string;
  patient: { firstName: string; lastName: string; documentType: string; documentNumber: string };
  practitionerId: string | null;
  reason: string | null;
  status: 'WAITING' | 'SCHEDULED' | 'CANCELLED';
  createdAt: string;
}

export async function addToWaitlist(input: {
  patientId: string;
  practitionerId?: string;
  reason?: string;
}): Promise<WaitlistEntry> {
  const { data } = await api.post('/appointments/lista-espera', input);
  return data;
}

export async function listWaitlist(): Promise<WaitlistEntry[]> {
  const { data } = await api.get('/appointments/lista-espera');
  return data;
}

export async function markWaitlistScheduled(id: string): Promise<WaitlistEntry> {
  const { data } = await api.patch(`/appointments/lista-espera/${id}/agendada`);
  return data;
}

export async function cancelWaitlistEntry(id: string): Promise<WaitlistEntry> {
  const { data } = await api.patch(`/appointments/lista-espera/${id}/cancelar`);
  return data;
}
