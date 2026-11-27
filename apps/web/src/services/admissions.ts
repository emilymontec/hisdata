import { api } from './api';

export interface Bed {
  id: string;
  code: string;
  isOccupied: boolean;
}

export interface Ward {
  id: string;
  name: string;
  beds: Bed[];
}

export interface Admission {
  id: string;
  status: string;
  admittedAt: string;
  dischargedAt?: string;
  bedId?: string;
}

export async function bedAvailability(): Promise<Ward[]> {
  const { data } = await api.get('/admissions/camas/disponibilidad');
  return data;
}

export async function createAdmission(input: { patientId: string; bedId?: string }): Promise<Admission> {
  const { data } = await api.post('/admissions', input);
  return data;
}

export async function dischargeAdmission(id: string): Promise<Admission> {
  const { data } = await api.patch(`/admissions/${id}/egreso`);
  return data;
}

export async function transferAdmission(
  id: string,
  input: { toBedId: string; reason?: string },
): Promise<Admission> {
  const { data } = await api.patch(`/admissions/${id}/traslado`, input);
  return data;
}

// ── Estructura física (solo ADMIN) ─────────────────────────────────────────

export async function createWard(name: string): Promise<Ward> {
  const { data } = await api.post('/admissions/estructura/pabellones', { name });
  return data;
}

export async function createBed(wardId: string, code: string) {
  const { data } = await api.post(`/admissions/estructura/pabellones/${wardId}/camas`, { code });
  return data;
}

export async function deleteBed(bedId: string): Promise<void> {
  await api.delete(`/admissions/estructura/camas/${bedId}`);
}
