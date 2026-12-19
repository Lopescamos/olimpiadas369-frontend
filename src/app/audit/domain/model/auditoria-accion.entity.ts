import { BaseEntity } from '../../../shared/infrastructure/base-entity';

export class AuditoriaAccion implements BaseEntity {
  constructor(
    public readonly id: number,
    public readonly usuarioId: number,
    public readonly usuarioNombre: string,
    public readonly accion: string,
    public readonly entidad: string,
    public readonly entidadId: number | null,
    public readonly detalle: string | null,
    public readonly ocurridoEn: Date,
  ) {}
}
