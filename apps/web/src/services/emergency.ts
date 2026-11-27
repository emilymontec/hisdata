import { api } from './api';
import { Patient } from './patients';

export type TriageLevel = 'ROJO' | 'NARANJA' | 'AMARILLO' | 'VERDE' | 'AZUL';

export type EmergencyVisitStatus =
  | 'ESPERANDO_TRIAGE'
  | 'ESPERANDO_ATENCION'
  | 'EN_ATENCION'
  | 'HOSPITALIZADO'
  | 'REMITIDO'
  | 'EGRESADO';

export interface EmergencyVisit {
  id: string;
  patientId: string;
  patient: Patient;
  arrivalAt: string;
  triageLevel: TriageLevel | null;
  triageNotes: string | null;
  status: EmergencyVisitStatus;
  admissionId: string | null;
  dischargedAt: string | null;
  createdAt: string;
}

export async function registerEmergencyVisit(patientId: string): Promise<EmergencyVisit> {
  const { data } = await api.post('/emergency/visitas', { patientId });
  return data;
}

export async function emergencyBoard(): Promise<EmergencyVisit[]> {
  const { data } = await api.get('/emergency/visitas/tablero');
  return data;
}

export async function setTriage(
  id: string,
  input: { triageLevel: TriageLevel; triageNotes?: string },
): Promise<EmergencyVisit> {
  const { data } = await api.patch(`/emergency/visitas/${id}/triage`, input);
  return data;
}

export async function startAttention(id: string): Promise<EmergencyVisit> {
  const { data } = await api.patch(`/emergency/visitas/${id}/iniciar-atencion`);
  return data;
}

export async function dischargeEmergencyVisit(id: string): Promise<EmergencyVisit> {
  const { data } = await api.patch(`/emergency/visitas/${id}/egreso`);
  return data;
}

export async function hospitalizeFromEmergency(id: string, bedId?: string): Promise<EmergencyVisit> {
  const { data } = await api.patch(`/emergency/visitas/${id}/hospitalizar`, { bedId });
  return data;
}
