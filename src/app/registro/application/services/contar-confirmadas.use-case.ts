import { inject, Injectable } from '@angular/core';
import { from, map, mergeMap, Observable, reduce } from 'rxjs';
import { RegistrosApi } from '../../infrastructure/registros-api/registros-api';

/** Cuántas fichas confirmadas tiene cada bloque, por id de bloque. */
export type ConfirmadasPorBloque = Record<number, number>;

const PETICIONES_A_LA_VEZ = 4;
/** Cuánto vale un conteo guardado cuando se pide reutilizarlo. */
const VIGENCIA_MS = 5 * 60_000;

/**
 * La API no ofrece conteos: hay que pedir las confirmadas de cada bloque. Se limita cuántas
 * peticiones van a la vez para no saturar el backend gratuito.
 *
 * Con `reutilizar`, un conteo de menos de cinco minutos no se vuelve a pedir. Inicio lo usa para
 * los bloques propios, que solo cambian cuando la misma persona confirma; la revisión lo mantiene
 * al día con `anotar`.
 */
@Injectable({ providedIn: 'root' })
export class ContarConfirmadasUseCase {
  private readonly api = inject(RegistrosApi);
  private readonly guardados = new Map<number, { total: number; en: number }>();

  execute(bloqueIds: number[], { reutilizar = false } = {}): Observable<ConfirmadasPorBloque> {
    const conocidos: ConfirmadasPorBloque = {};
    const porPedir: number[] = [];
    for (const id of bloqueIds) {
      const guardado = this.guardados.get(id);
      if (reutilizar && guardado && Date.now() - guardado.en < VIGENCIA_MS) conocidos[id] = guardado.total;
      else porPedir.push(id);
    }
    return from(porPedir).pipe(
      mergeMap(
        (id) =>
          this.api.confirmadosDelBloque(id).pipe(
            map((lista) => {
              this.anotar(id, lista.length);
              return { [id]: lista.length };
            }),
          ),
        PETICIONES_A_LA_VEZ,
      ),
      reduce<ConfirmadasPorBloque, ConfirmadasPorBloque>((todas, una) => ({ ...todas, ...una }), conocidos),
    );
  }

  /** Registra un conteo que se obtuvo por otro camino, por ejemplo al cargar la revisión. */
  anotar(bloqueId: number, total: number): void {
    this.guardados.set(bloqueId, { total, en: Date.now() });
  }

  /** Descarta el conteo de un bloque que acaba de cambiar. */
  olvidar(bloqueId: number): void {
    this.guardados.delete(bloqueId);
  }
}
