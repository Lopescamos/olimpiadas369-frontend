import { BaseResource } from '../../../shared/infrastructure/base-response';

export interface SedeResource extends BaseResource {
  id: number;
  nombre: string;
  direccion?: string;
  fechaEvento: string;
  estado: string;
}

export interface CrearSedeRequest {
  nombre: string;
  direccion?: string;
  fechaEvento: string;
}
