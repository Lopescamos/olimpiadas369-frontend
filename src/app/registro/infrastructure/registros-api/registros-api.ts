import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Registro } from '../../domain/model/registro.entity';
import { RegistroAssembler } from './registro-assembler';
import { RegistroResource, UpdateRegistroRequest } from './registro-response';

@Injectable({ providedIn: 'root' })
export class RegistrosApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}${environment.endpoints.registros}`;
  private readonly assembler = new RegistroAssembler();

  listByBloque(bloqueId: number, soloPendientes = false): Observable<Registro[]> {
    const params = new HttpParams()
      .set('bloqueId', bloqueId)
      .set('soloPendientes', soloPendientes);
    return this.http
      .get<RegistroResource[]>(this.baseUrl, { params })
      .pipe(map((r) => this.assembler.toEntitiesFromResponse(r)));
  }

  getById(id: number): Observable<Registro> {
    return this.http
      .get<RegistroResource>(`${this.baseUrl}/${id}`)
      .pipe(map((r) => this.assembler.toEntityFromResource(r)));
  }

  /** Marca el registro como "en revisión" para el usuario actual. */
  tomarEnRevision(id: number): Observable<Registro> {
    return this.http
      .post<RegistroResource>(`${this.baseUrl}/${id}/tomar`, {})
      .pipe(map((r) => this.assembler.toEntityFromResource(r)));
  }

  /** Guarda correcciones sin confirmar — permite salir y volver. */
  update(id: number, payload: UpdateRegistroRequest): Observable<Registro> {
    return this.http
      .put<RegistroResource>(`${this.baseUrl}/${id}`, payload)
      .pipe(map((r) => this.assembler.toEntityFromResource(r)));
  }

  /** Confirma el registro — se recalcula puntaje y pasa a estado CONFIRMADO. */
  confirmar(id: number): Observable<Registro> {
    return this.http
      .post<RegistroResource>(`${this.baseUrl}/${id}/confirmar`, {})
      .pipe(map((r) => this.assembler.toEntityFromResource(r)));
  }

  liberar(id: number): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/${id}/liberar`, {});
  }

  /** Para "editar foto" desde revisión — pide signed URL de la imagen actual. */
  getImagenUrl(id: number): Observable<string> {
    return this.http
      .get<{ url: string }>(`${this.baseUrl}/${id}/imagen-url`)
      .pipe(map((r) => r.url));
  }
}
