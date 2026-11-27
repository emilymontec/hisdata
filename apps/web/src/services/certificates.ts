import { api } from './api';

export interface Certificate {
  id: string;
  type: string;
  content: string;
  patientAcceptedAt: string | null;
  patientAcceptedByName: string | null;
  createdAt: string;
}

export async function listCertificatesByPatient(patientId: string): Promise<Certificate[]> {
  const { data } = await api.get(`/certificates/paciente/${patientId}`);
  return data;
}

export async function createCertificate(input: {
  patientId: string;
  type: string;
  content: string;
  patientAcceptedByName?: string;
  patientAcceptedAt?: string;
}): Promise<Certificate> {
  const { data } = await api.post('/certificates', input);
  return data;
}
