import { Nivel } from './nivel.enum';

/** `CUARTO` puede ser de Primaria o de Secundaria: el grado siempre va junto con el nivel. */
export enum Grado {
  Tres = 'TRES',
  Cuatro = 'CUATRO',
  Cinco = 'CINCO',
  Primero = 'PRIMERO',
  Segundo = 'SEGUNDO',
  Tercero = 'TERCERO',
  Cuarto = 'CUARTO',
  Quinto = 'QUINTO',
  Sexto = 'SEXTO',
}

export const GRADO_LABEL: Record<Grado, string> = {
  [Grado.Tres]: '3 años',
  [Grado.Cuatro]: '4 años',
  [Grado.Cinco]: '5 años',
  [Grado.Primero]: '1.º',
  [Grado.Segundo]: '2.º',
  [Grado.Tercero]: '3.º',
  [Grado.Cuarto]: '4.º',
  [Grado.Quinto]: '5.º',
  [Grado.Sexto]: '6.º',
};

const SECUNDARIA = [Grado.Primero, Grado.Segundo, Grado.Tercero, Grado.Cuarto, Grado.Quinto];

/** El backend acepta combinaciones imposibles (Inicial + sexto): aquí se evitan. */
export const GRADOS_POR_NIVEL: Record<Nivel, Grado[]> = {
  [Nivel.Inicial]: [Grado.Tres, Grado.Cuatro, Grado.Cinco],
  [Nivel.Primaria]: [...SECUNDARIA, Grado.Sexto],
  [Nivel.Secundaria]: SECUNDARIA,
};
