import { BaseResource } from '../../../shared/infrastructure/base-response';

export interface BloqueResource extends BaseResource {
  id: number;
  sedeId: number;
  curso: string;
  nivel: string;
  grado: string;
  completado: boolean;
  bloqueadoPor: number | null;
  claveCargada: boolean;
  totalRegistros: number;
  registrosConfirmados: number;
}

export interface CreateBloqueRequest {
  sedeId: number;
  curso: string;
  nivel: string;
  grado: string;
}
