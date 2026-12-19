import { ApiError } from '../domain/model/api-error';

/**
 * Texto para el usuario. Primero los mensajes propios de la operación (por `code`),
 * después los casos generales y, si nada coincide, el mensaje por defecto.
 */
export function mensajeDeError(
  error: unknown,
  porDefecto: string,
  porCodigo: Record<string, string> = {},
): string {
  if (!(error instanceof ApiError)) return porDefecto;
  if (error.code && porCodigo[error.code]) return porCodigo[error.code];
  if (error.status === 0) {
    return 'No hay conexión con el servidor. Si es el primer uso del día, puede tardar hasta un minuto en iniciar.';
  }
  if (error.code === 'FORBIDDEN') return 'No tienes permiso para realizar esta acción.';
  if (error.status >= 500) return 'Error del servidor. Intenta nuevamente en unos minutos.';
  return porDefecto;
}
