import { BaseEntity } from '../../../shared/infrastructure/base-entity';
import { Curso } from './curso.enum';
import { Nivel } from './nivel.enum';
import { Opcion } from './opcion.enum';

/** Clave de respuestas correctas — scope por curso+nivel+grado (no por sede). */
export class ClaveRespuestas implements BaseEntity {
  constructor(
    public readonly id: number,
    public readonly curso: Curso,
    public readonly nivel: Nivel,
    public readonly grado: string,
    public readonly respuestas: { numero: number; correcta: Opcion }[],
  ) {}
}

export enum TipoCorreccionClave {
  CorregirOpcion = 'CORREGIR_OPCION',
  AnularPregunta = 'ANULAR_PREGUNTA',
}
