import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { BaseApiEndpoint } from '../../../shared/infrastructure/base-api-endpoint';
import { Bloque } from '../../domain/model/bloque.entity';
import { BloqueAssembler } from './bloque-assembler';
import { BloqueResource } from './bloque-response';

@Injectable({ providedIn: 'root' })
export class BloquesApi extends BaseApiEndpoint<
  Bloque,
  BloqueResource,
  BloqueResource[],
  BloqueAssembler
> {
  constructor() {
    super(
      inject(HttpClient),
      `${environment.apiBaseUrl}${environment.endpoints.bloques}`,
      new BloqueAssembler(),
    );
  }

  listBySede(sedeId: number): Observable<Bloque[]> {
    return this.http
      .get<BloqueResource[]>(this.baseUrl, { params: { sedeId } })
      .pipe(map((r) => this.assembler.toEntitiesFromResponse(r)));
  }

  seleccionar(id: number): Observable<number> {
    return this.http.post<number>(`${this.baseUrl}/${id}/seleccionar`, null);
  }

  completar(id: number): Observable<number> {
    return this.http.post<number>(`${this.baseUrl}/${id}/completar`, null);
  }

  /** TODO(feature/ranking-exportacion): esta ruta no existe; el ranking saldrá de las fichas confirmadas. */
  ranking(id: number): Observable<never[]> {
    return this.http.get<never[]>(`${this.baseUrl}/${id}/ranking`);
  }
}
