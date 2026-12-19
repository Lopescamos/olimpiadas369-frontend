export enum Curso {
  Matematica = 'MATEMATICA',
  Comunicacion = 'COMUNICACION',
  Ciencia = 'CIENCIA',
}

export const CURSO_LABEL: Record<Curso, string> = {
  [Curso.Matematica]: 'Matemática',
  [Curso.Comunicacion]: 'Comunicación',
  [Curso.Ciencia]: 'Ciencia',
};

export const CURSOS = Object.values(Curso);
