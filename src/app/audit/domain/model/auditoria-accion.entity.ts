import { BaseEntity } from '../../../shared/domain/model/base-entity';

export class AuditoriaAccion implements BaseEntity {
  constructor(
    readonly id: number,
    /** null si no había sesión, como en el propio inicio de sesión. */
    readonly usuarioId: number | null,
    /** Nombre del comando del backend, ej. `ConfirmarRegistroCommand`. */
    readonly accion: string,
    readonly entidad: string,
    /** null si la acción falló o no devuelve un id. */
    readonly entidadId: number | null,
    readonly fecha: Date,
  ) {}
}
