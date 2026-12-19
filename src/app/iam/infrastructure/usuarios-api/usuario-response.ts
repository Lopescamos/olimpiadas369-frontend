import { BaseResource } from '../../../shared/infrastructure/base-response';

export interface UsuarioResource extends BaseResource {
  id: number;
  nombreCompleto: string;
  correo: string;
  rol: string;
  estado: string;
  /** Solo llega si el usuario está inactivo. */
  desactivadoEn?: string;
}

export interface InvitarUsuarioRequest {
  nombreCompleto: string;
  correo: string;
  rol: string;
}

export interface ActualizarUsuarioRequest {
  nombreCompleto?: string;
  rol?: string;
}
