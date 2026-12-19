import { BaseEntity } from '../../../shared/domain/model/base-entity';
import { EstadoLote } from './estado-lote.enum';

export class Lote implements BaseEntity {
  constructor(
    readonly id: number,
    readonly bloqueId: number,
    readonly tutorId: number,
    readonly estado: EstadoLote,
    readonly totalFotosEsperadas: number | null,
    /** El backend todavía no lo actualiza al subir fotos. */
    readonly totalFotosRecibidas: number,
  ) {}
}
