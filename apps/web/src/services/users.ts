import { api } from './api';

export interface ManagedUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  roleCode: string;
  status: 'ACTIVE' | 'SUSPENDED' | 'LOCKED';
}

export interface CreateUserInput {
  email: string;
  firstName: string;
  lastName: string;
  roleCode: string;
  temporaryPassword: string;
}

export interface UpdateUserInput {
  firstName?: string;
  lastName?: string;
  roleCode?: string;
  status?: 'ACTIVE' | 'SUSPENDED' | 'LOCKED';
}

export interface PractitionerOption {
  id: string;
  firstName: string;
  lastName: string;
}

export async function listPractitioners(): Promise<PractitionerOption[]> {
  const { data } = await api.get('/users/profesionales');
  return data;
}

export async function listUsers(): Promise<ManagedUser[]> {
  const { data } = await api.get('/users');
  return data;
}

export async function createUser(input: CreateUserInput): Promise<ManagedUser> {
  const { data } = await api.post('/users', input);
  return data;
}

export async function updateUser(id: string, input: UpdateUserInput): Promise<ManagedUser> {
  const { data } = await api.patch(`/users/${id}`, input);
  return data;
}

export async function changeOwnPassword(currentPassword: string, newPassword: string): Promise<void> {
  await api.patch('/users/me/password', { currentPassword, newPassword });
}

/** Actualiza los datos personales del propio usuario (el correo lo asigna la institución). */
export async function updateOwnProfile(firstName: string, lastName: string): Promise<void> {
  await api.patch('/users/me', { firstName, lastName });
}
