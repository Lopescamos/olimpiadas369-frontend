import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { BaseApiEndpoint } from '../../../shared/infrastructure/base-api-endpoint';
import { Usuario } from '../../domain/model/usuario.entity';
import { UsuarioAssembler } from './usuario-assembler';
import { ActualizarUsuarioRequest, InvitarUsuarioRequest, UsuarioResource } from './usuario-response';

@Injectable({ providedIn: 'root' })
export class UsuariosApi extends BaseApiEndpoint<
  Usuario,
  UsuarioResource,
  UsuarioResource[],
  UsuarioAssembler
> {
  constructor() {
    super(
      inject(HttpClient),
      `${environment.apiBaseUrl}${environment.endpoints.usuarios}`,
      new UsuarioAssembler(),
    );
  }

  /** A diferencia de otros POST, este responde el usuario completo. */
  invitar(payload: InvitarUsuarioRequest): Observable<Usuario> {
    return this.http
      .post<UsuarioResource>(this.baseUrl, payload)
      .pipe(map((r) => this.assembler.toEntityFromResource(r)));
  }

  actualizar(id: number, payload: ActualizarUsuarioRequest): Observable<Usuario> {
    return this.http
      .put<UsuarioResource>(`${this.baseUrl}/${id}`, payload)
      .pipe(map((r) => this.assembler.toEntityFromResource(r)));
  }

  desactivar(id: number): Observable<number> {
    return this.http.post<number>(`${this.baseUrl}/${id}/desactivar`, null);
  }

  reactivar(id: number): Observable<number> {
    return this.http.post<number>(`${this.baseUrl}/${id}/reactivar`, null);
  }

  asignarSede(id: number, sedeId: number): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/${id}/sedes`, { sedeId });
  }
}
