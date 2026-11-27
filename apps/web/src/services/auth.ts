import { api } from './api';

/**
 * El envío real de correo está pendiente de un proveedor aprobado (ver
 * docs/gestion/decisiones-pendientes.md). En entornos no productivos, el backend
 * devuelve `debugToken` para poder probar el flujo completo sin un canal de correo real.
 */
export async function requestPasswordReset(email: string): Promise<{ debugToken?: string }> {
  const { data } = await api.post('/auth/password-reset/request', { email });
  return data ?? {};
}

export async function confirmPasswordReset(token: string, newPassword: string): Promise<void> {
  await api.post('/auth/password-reset/confirm', { token, newPassword });
}
