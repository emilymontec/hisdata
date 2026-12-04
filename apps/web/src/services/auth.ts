import { api } from './api';

/**
 * El backend envía por correo un enlace directo de recuperación (ver
 * apps/api/src/common/mail/mail.templates.ts). En entornos no productivos también devuelve
 * `debugToken` para poder probar el flujo completo sin un canal de correo real.
 */
export async function requestPasswordReset(email: string): Promise<{ debugToken?: string }> {
  const { data } = await api.post('/auth/password-reset/request', { email });
  return data ?? {};
}

export async function confirmPasswordReset(token: string, newPassword: string): Promise<void> {
  await api.post('/auth/password-reset/confirm', { token, newPassword });
}
