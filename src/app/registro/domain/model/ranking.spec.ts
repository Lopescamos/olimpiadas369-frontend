import { EstadoRegistro } from './estado-registro.enum';
import { calcularRanking } from './ranking';
import { Registro } from './registro.entity';

const conPuntaje = (id: number, puntaje: number) =>
  new Registro(id, 1, 1, null, null, null, 0, 0, 0, 0, puntaje, EstadoRegistro.Confirmado, false, null);

describe('calcularRanking', () => {
  it('ordena por puntaje y los empates comparten puesto', () => {
    const ranking = calcularRanking([
      conPuntaje(1, 180),
      conPuntaje(2, 300),
      conPuntaje(3, 233),
      conPuntaje(4, 233),
    ]);
    expect(ranking.map((p) => [p.puesto, p.registro.id])).toEqual([
      [1, 2],
      [2, 3],
      [2, 4],
      [4, 1],
    ]);
  });

  it('no altera la lista original', () => {
    const registros = [conPuntaje(1, 10), conPuntaje(2, 20)];
    calcularRanking(registros);
    expect(registros.map((r) => r.id)).toEqual([1, 2]);
  });
});
