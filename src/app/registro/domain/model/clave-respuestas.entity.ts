import { BaseEntity } from '../../../shared/domain/model/base-entity';
import { Curso } from './curso.enum';
import { Examen } from './examen';
import { Grado } from './grado.enum';
import { Nivel } from './nivel.enum';
import { Opcion } from './opcion.enum';

export const TOTAL_PREGUNTAS = 20;

/** Respuestas correctas de un examen. Vale para todas las sedes. Inicial no tiene clave. */
export class ClaveRespuestas implements BaseEntity, Examen {
  constructor(
    readonly id: number,
    readonly curso: Curso,
    readonly nivel: Nivel,
    readonly grado: Grado,
    /** Sube con cada corrección del Caso A. */
    readonly version: number,
    /** Ordenadas: la posición 0 es la pregunta 1. */
    readonly respuestas: Opcion[],
  ) {}
}
