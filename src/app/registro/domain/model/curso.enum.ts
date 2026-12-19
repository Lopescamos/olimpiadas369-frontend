export enum Curso {
  Matematica = 'MATEMATICA',
  Comunicacion = 'COMUNICACION',
}

export const CURSO_LABEL: Record<Curso, string> = {
  [Curso.Matematica]: 'Matemática',
  [Curso.Comunicacion]: 'Comunicación',
};

export const CURSOS = Object.values(Curso);
