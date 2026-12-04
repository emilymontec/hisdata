import axios from 'axios';

/**
 * Mensaje legible para un error de la API.
 * El backend responde { statusCode, message, timestamp, path }; las validaciones
 * devuelven un arreglo de mensajes. Sin respuesta, el problema es de conexión.
 */
export function apiErrorMessage(error: unknown, fallback: string): string {
  if (!axios.isAxiosError(error)) return fallback;

  if (!error.response) {
    return 'No pudimos conectar con el servidor. Verifica que la API esté en ejecución.';
  }

  if (error.response.status === 429) {
    return 'Demasiadas solicitudes. Espera un minuto e intenta de nuevo.';
  }

  const payload = error.response.data as { message?: unknown; error?: unknown } | undefined;

  let raw: unknown = payload?.message ?? payload?.error;
  // Compatibilidad con respuestas que anidaban la excepción completa en "message".
  if (raw && typeof raw === 'object' && !Array.isArray(raw) && 'message' in raw) {
    raw = (raw as { message?: unknown }).message;
  }

  if (typeof raw === 'string' && raw.trim()) return raw;
  if (Array.isArray(raw)) {
    const messages = raw.filter((item): item is string => typeof item === 'string' && item.trim() !== '');
    if (messages.length > 0) return messages.join(' ');
  }

  return fallback;
}
