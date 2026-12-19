import { Registro } from './registro.entity';

export interface PuestoRanking {
  puesto: number;
  registro: Registro;
}

/**
 * Ordena por puntaje, de mayor a menor. Los empates comparten puesto (1, 2, 2, 4): el desempate
 * oficial es por hora de finalización, que la API todavía no incluye.
 */
export function calcularRanking(registros: Registro[]): PuestoRanking[] {
  return [...registros]
    .sort((a, b) => b.puntaje - a.puntaje)
    .map((registro, _, ordenados) => ({
      puesto: ordenados.findIndex((r) => r.puntaje === registro.puntaje) + 1,
      registro,
    }));
}
