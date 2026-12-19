import { BaseResource } from '../../../shared/infrastructure/base-response';

export interface UsuarioResource extends BaseResource {
  id: number;
  nombre: string;
  correo: string;
  rol: string;
  estado: string;
  sedeIds?: number[];
}

export interface CreateUsuarioRequest {
  nombre: string;
  correo: string;
  rol: string;
  sedeId?: number;
}

export interface UpdateUsuarioRequest {
  nombre?: string;
  rol?: string;
}

export interface AssignUsuarioToSedeRequest {
  sedeId: number;
}
