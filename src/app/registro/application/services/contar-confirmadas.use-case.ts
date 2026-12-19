import { inject, Injectable } from '@angular/core';
import { from, map, mergeMap, Observable, reduce } from 'rxjs';
import { RegistrosApi } from '../../infrastructure/registros-api/registros-api';

/** Cuántas fichas confirmadas tiene cada bloque, por id de bloque. */
export type ConfirmadasPorBloque = Record<number, number>;

const PETICIONES_A_LA_VEZ = 4;

/**
 * La API no ofrece conteos: hay que pedir las confirmadas de cada bloque. Se limita cuántas
 * peticiones van a la vez para no saturar el backend gratuito.
 */
@Injectable({ providedIn: 'root' })
export class ContarConfirmadasUseCase {
  private readonly api = inject(RegistrosApi);

  execute(bloqueIds: number[]): Observable<ConfirmadasPorBloque> {
    return from(bloqueIds).pipe(
      mergeMap(
        (id) => this.api.confirmadosDelBloque(id).pipe(map((lista) => ({ [id]: lista.length }))),
        PETICIONES_A_LA_VEZ,
      ),
      reduce<ConfirmadasPorBloque, ConfirmadasPorBloque>((todas, una) => ({ ...todas, ...una }), {}),
    );
  }
}
