import { inject, Injectable } from '@angular/core';
import { Observable, of, switchMap } from 'rxjs';
import { BloquesApi } from '../../../registro/infrastructure/bloques-api/bloques-api';
import { LotesApi } from '../../../registro/infrastructure/lotes-api/lotes-api';

/** Toma el bloque si está libre y abre un lote en él. Emite el id del lote. */
@Injectable({ providedIn: 'root' })
export class AbrirLoteUseCase {
  private readonly bloquesApi = inject(BloquesApi);
  private readonly lotesApi = inject(LotesApi);

  execute(bloqueId: number, tutorId: number, totalFotosEsperadas: number): Observable<number> {
    return this.bloquesApi.getById(bloqueId).pipe(
      // Volver a seleccionar un bloque tomado pisaría la hora en que se tomó.
      switchMap((bloque) =>
        bloque.estado === 'LIBRE' ? this.bloquesApi.seleccionar(bloqueId) : of(bloqueId),
      ),
      switchMap(() => this.lotesApi.abrir({ bloqueId, tutorId, totalFotosEsperadas })),
    );
  }
}
