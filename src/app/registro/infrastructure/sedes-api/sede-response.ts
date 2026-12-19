import { BaseResource } from '../../../shared/infrastructure/base-response';

export interface SedeResource extends BaseResource {
  id: number;
  nombre: string;
  direccion?: string | null;
  activa?: boolean;
}

export interface CreateSedeRequest {
  nombre: string;
  direccion?: string;
}

export interface UpdateSedeRequest {
  nombre?: string;
  direccion?: string;
  activa?: boolean;
}
