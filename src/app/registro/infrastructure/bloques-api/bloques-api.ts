import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { BaseApi } from '../../../shared/infrastructure/base-api';
import { Bloque } from '../../domain/model/bloque.entity';
import { BloqueAssembler } from './bloque-assembler';
import { BloqueResource, CreateBloqueRequest } from './bloque-response';

@Injectable({ providedIn: 'root' })
export class BloquesApi extends BaseApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}${environment.endpoints.bloques}`;
  private readonly assembler = new BloqueAssembler();

  listBySede(sedeId: number): Observable<Bloque[]> {
    const params = new HttpParams().set('sedeId', sedeId);
    return this.http
      .get<BloqueResource[]>(this.baseUrl, { params })
      .pipe(map((r) => this.assembler.toEntitiesFromResponse(r)));
  }

  getById(id: number): Observable<Bloque> {
    return this.http
      .get<BloqueResource>(`${this.baseUrl}/${id}`)
      .pipe(map((r) => this.assembler.toEntityFromResource(r)));
  }

  create(payload: CreateBloqueRequest): Observable<Bloque> {
    return this.http
      .post<BloqueResource>(this.baseUrl, payload)
      .pipe(map((r) => this.assembler.toEntityFromResource(r)));
  }

  /** Selecciona el bloque y lo bloquea para el usuario actual. */
  tomar(id: number): Observable<Bloque> {
    return this.http
      .post<BloqueResource>(`${this.baseUrl}/${id}/tomar`, {})
      .pipe(map((r) => this.assembler.toEntityFromResource(r)));
  }

  liberar(id: number): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/${id}/liberar`, {});
  }

  marcarCompletado(id: number): Observable<Bloque> {
    return this.http
      .post<BloqueResource>(`${this.baseUrl}/${id}/completar`, {})
      .pipe(map((r) => this.assembler.toEntityFromResource(r)));
  }

  /** Ranking por bloque — orden por puntaje, desempate por horaFinalizacion. */
  ranking(id: number): Observable<
    { posicion: number; registroId: number; nombre: string; apellidos: string; colegio: string; puntaje: number; horaFinalizacion: string | null }[]
  > {
    return this.http
      .get<{ ranking: { posicion: number; registroId: number; nombre: string; apellidos: string; colegio: string; puntaje: number; horaFinalizacion: string | null }[] }>(
        `${this.baseUrl}/${id}/ranking`,
      )
      .pipe(map((r) => r.ranking ?? []));
  }
}
