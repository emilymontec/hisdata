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
