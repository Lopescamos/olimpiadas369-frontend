import { BaseEntity } from '../../../shared/domain/model/base-entity';

export class Sede implements BaseEntity {
  constructor(
    readonly id: number,
    readonly nombre: string,
    readonly direccion: string | null,
    /** Fecha sin hora, `AAAA-MM-DD`. */
    readonly fechaEvento: string,
    /** Texto libre en el backend: PROGRAMADA, EN_CURSO, CERRADA. */
    readonly estado: string,
  ) {}
}
