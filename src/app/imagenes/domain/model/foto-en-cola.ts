export type EstadoFoto = 'PENDIENTE' | 'SUBIENDO' | 'PROCESANDO' | 'LISTA' | 'ERROR';

/** Foto elegida en la web, mientras se sube y se convierte en ficha. */
export interface FotoEnCola {
  /** Identificador local, solo para la lista. */
  readonly clave: number;
  readonly archivo: File;
  readonly estado: EstadoFoto;
  readonly orden: number | null;
  /** Si ya tiene imagen, reintentar solo la procesa: no la sube otra vez. */
  readonly imagenId: number | null;
  readonly error: string | null;
}

const TIPOS = ['image/jpeg', 'image/png'];
const MAXIMO_MB = 15;

/** Motivo por el que no se puede subir, o null si es válida. */
export function motivoDeRechazo(archivo: File): string | null {
  if (!TIPOS.includes(archivo.type)) return 'no es JPG ni PNG';
  if (archivo.size > MAXIMO_MB * 1024 * 1024) return `pesa más de ${MAXIMO_MB} MB`;
  return null;
}
