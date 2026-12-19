import { BaseEntity } from '../../../shared/domain/model/base-entity';
import { EstadoRegistro } from './estado-registro.enum';

/** Ficha digitalizada de un alumno. La API todavía no incluye sus 20 respuestas. */
export class Registro implements BaseEntity {
  constructor(
    readonly id: number,
    readonly bloqueId: number,
    readonly imagenId: number,
    readonly nombre: string | null,
    readonly apellidos: string | null,
    /** Lo que se leyó en la ficha, sin cruzar con el catálogo de colegios. */
    readonly colegio: string | null,
    readonly correctas: number,
    readonly incorrectas: number,
    readonly anuladas: number,
    readonly blancos: number,
    readonly puntaje: number,
    readonly estado: EstadoRegistro,
    readonly tieneObservacion: boolean,
    /** De 0 a 1. */
    readonly confianza: number | null,
  ) {}

  get estaConfirmado(): boolean {
    return this.estado === EstadoRegistro.Confirmado;
  }

  get alumno(): string | null {
    return [this.apellidos, this.nombre].filter(Boolean).join(', ') || null;
  }
}
