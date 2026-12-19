import { BaseResource } from '../../../shared/infrastructure/base-response';

export interface RespuestaAlumnoResource {
  numero: number;
  marcada: string | null;
  anulada: boolean;
  confianza: number;
}

export interface RegistroResource extends BaseResource {
  id: number;
  bloqueId: number;
  loteId: number;
  imagenId: number | null;
  nombre: string;
  apellidos: string;
  colegio: string;
  estado: string;
  correctas: number;
  incorrectas: number;
  puntaje: number;
  horaFinalizacion: string | null;
  respuestas: RespuestaAlumnoResource[];
  observaciones: string | null;
  confianzaGlobal: number;
}

export interface UpdateRegistroRequest {
  nombre?: string;
  apellidos?: string;
  colegio?: string;
  horaFinalizacion?: string;
  observaciones?: string;
  respuestas?: { numero: number; marcada: string | null; anulada: boolean }[];
}
