import { Curso, CURSO_LABEL } from './curso.enum';
import { Grado, GRADO_LABEL } from './grado.enum';
import { Nivel, NIVEL_LABEL } from './nivel.enum';

/** Curso + nivel + grado: identifica una clave y, dentro de una sede, un bloque. */
export interface Examen {
  curso: Curso;
  nivel: Nivel;
  grado: Grado;
}

export function etiquetaGrado({ nivel, grado }: Pick<Examen, 'nivel' | 'grado'>): string {
  return `${NIVEL_LABEL[nivel]} · ${GRADO_LABEL[grado]}`;
}

export function etiquetaExamen(examen: Examen): string {
  return `${CURSO_LABEL[examen.curso]} · ${etiquetaGrado(examen)}`;
}
