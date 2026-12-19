import { BaseEntity } from '../../../shared/domain/model/base-entity';
import { Opcion } from './opcion.enum';

export enum TipoCorreccion {
  /** Caso A: la clave estaba mal registrada. Cambia la opción y recalcula. */
  ErrorRegistro = 'ERROR_REGISTRO',
  /** Caso B: la pregunta estaba mal planteada. +1 punto a todos, sin cambiar la clave. */
  PreguntaMalPlanteada = 'PREGUNTA_MAL_PLANTEADA',
}

export class CorreccionClave implements BaseEntity {
  constructor(
    readonly id: number,
    readonly tipo: TipoCorreccion,
    readonly numeroPregunta: number,
    readonly opcionAnterior: Opcion | null,
    readonly opcionNueva: Opcion | null,
    readonly motivo: string | null,
    readonly fichasRecalculadas: number,
  ) {}
}
