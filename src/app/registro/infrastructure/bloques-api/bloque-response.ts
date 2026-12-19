import { BaseResource } from '../../../shared/infrastructure/base-response';

/** Los campos opcionales no llegan cuando son null. */
export interface BloqueResource extends BaseResource {
  id: number;
  sedeId: number;
  curso: string;
  nivel: string;
  grado: string;
  tutorAsignadoId?: number;
  bloqueadoDesde?: string;
  completado: boolean;
}

export interface CrearBloqueRequest {
  sedeId: number;
  curso: string;
  nivel: string;
  grado: string;
  tutorAsignadoId?: number;
}
