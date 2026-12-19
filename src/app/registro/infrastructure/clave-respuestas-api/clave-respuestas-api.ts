import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ClaveRespuestas, TipoCorreccionClave } from '../../domain/model/clave-respuestas.entity';
import { Curso } from '../../domain/model/curso.enum';
import { Nivel } from '../../domain/model/nivel.enum';
import { Opcion } from '../../domain/model/opcion.enum';

interface ClaveRespuestasResource {
  id: number;
  curso: string;
  nivel: string;
  grado: string;
  respuestas: { numero: number; correcta: string }[];
}

export interface CreateClaveRespuestasRequest {
  curso: Curso;
  nivel: Nivel;
  grado: string;
  respuestas: { numero: number; correcta: Opcion }[];
}

export interface AplicarCorreccionClaveRequest {
  numeroPregunta: number;
  tipo: TipoCorreccionClave;
  nuevaOpcion?: Opcion;
}

@Injectable({ providedIn: 'root' })
export class ClaveRespuestasApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}${environment.endpoints.clavesRespuestas}`;

  listAll(): Observable<ClaveRespuestas[]> {
    return this.http.get<ClaveRespuestasResource[]>(this.baseUrl).pipe(map((lista) => (lista ?? []).map(this.toEntity)));
  }

  getByScope(curso: Curso, nivel: Nivel, grado: string): Observable<ClaveRespuestas | null> {
    const params = new HttpParams().set('curso', curso).set('nivel', nivel).set('grado', grado);
    return this.http
      .get<ClaveRespuestasResource | null>(`${this.baseUrl}/buscar`, { params })
      .pipe(map((r) => (r ? this.toEntity(r) : null)));
  }

  create(payload: CreateClaveRespuestasRequest): Observable<ClaveRespuestas> {
    return this.http.post<ClaveRespuestasResource>(this.baseUrl, payload).pipe(map(this.toEntity));
  }

  /** Corrección Caso A / Caso B del contexto de negocio (9.13). Dispara recálculo. */
  aplicarCorreccion(id: number, payload: AplicarCorreccionClaveRequest): Observable<ClaveRespuestas> {
    return this.http
      .post<ClaveRespuestasResource>(`${this.baseUrl}/${id}/corregir`, payload)
      .pipe(map(this.toEntity));
  }

  private toEntity = (r: ClaveRespuestasResource): ClaveRespuestas =>
    new ClaveRespuestas(
      r.id,
      r.curso as Curso,
      r.nivel as Nivel,
      r.grado,
      (r.respuestas ?? []).map((rr) => ({ numero: rr.numero, correcta: rr.correcta as Opcion })),
    );
}
