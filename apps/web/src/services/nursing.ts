import { api } from './api';

export interface NursingNote {
  id: string;
  observation: string;
  vitalSigns?: Record<string, unknown>;
  createdAt: string;
}

export async function listNotesByAdmission(admissionId: string): Promise<NursingNote[]> {
  const { data } = await api.get(`/nursing-notes/admision/${admissionId}`);
  return data;
}

export async function createNursingNote(input: {
  admissionId?: string;
  observation: string;
  vitalSigns?: Record<string, unknown>;
}): Promise<NursingNote> {
  const { data } = await api.post('/nursing-notes', input);
  return data;
}

// ── Kardex / plan de cuidados (tareas del turno) ──────────────────────────

export interface CarePlanItem {
  id: string;
  admissionId: string;
  description: string;
  scheduledFor: string | null;
  status: 'PENDIENTE' | 'COMPLETADA';
  createdAt: string;
}

export async function createCarePlanItem(input: {
  admissionId: string;
  description: string;
  scheduledFor?: string;
}): Promise<CarePlanItem> {
  const { data } = await api.post('/nursing-notes/plan-cuidados', input);
  return data;
}

export async function listCarePlanByAdmission(admissionId: string): Promise<CarePlanItem[]> {
  const { data } = await api.get('/nursing-notes/plan-cuidados', { params: { admissionId } });
  return data;
}

export async function completeCarePlanItem(id: string): Promise<CarePlanItem> {
  const { data } = await api.patch(`/nursing-notes/plan-cuidados/${id}/completar`);
  return data;
}

// ── Administración de medicamentos (MAR) ──────────────────────────────────

export interface MedicationAdministration {
  id: string;
  prescriptionItemId: string;
  administeredAt: string;
  notes: string | null;
  prescriptionItem?: { medication?: { name: string } | null; freeTextDrug?: string | null };
}

export async function createMedicationAdministration(input: {
  prescriptionItemId: string;
  admissionId?: string;
  notes?: string;
}): Promise<MedicationAdministration> {
  const { data } = await api.post('/nursing-notes/administraciones', input);
  return data;
}

export async function listMedicationAdministrationsByAdmission(
  admissionId: string,
): Promise<MedicationAdministration[]> {
  const { data } = await api.get('/nursing-notes/administraciones', { params: { admissionId } });
  return data;
}

export interface PrescriptionItemOption {
  id: string;
  prescriptionId: string;
  medicationName: string;
  dosageInstructions: string;
}

export async function listPrescriptionItemsByAdmission(
  admissionId: string,
): Promise<PrescriptionItemOption[]> {
  const { data } = await api.get('/nursing-notes/items-prescripcion', {
    params: { admissionId },
  });
  return data;
}
