import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { BaseApiEndpoint } from '../../../shared/infrastructure/base-api-endpoint';
import { Usuario } from '../../domain/model/usuario.entity';
import { UsuarioAssembler } from './usuario-assembler';
import { AssignUsuarioToSedeRequest, UsuarioResource } from './usuario-response';

export class UsuariosApiEndpoint extends BaseApiEndpoint<
  Usuario,
  UsuarioResource,
  UsuarioResource[],
  UsuarioAssembler
> {
  constructor(http: HttpClient) {
    super(
      http,
      `${environment.apiBaseUrl}${environment.endpoints.usuarios}`,
      new UsuarioAssembler(),
    );
  }

  activate(id: number): Observable<Usuario> {
    return this.http
      .post<UsuarioResource>(`${this.baseUrl}/${id}/activar`, {})
      .pipe(map((r) => this.assembler.toEntityFromResource(r)));
  }

  deactivate(id: number): Observable<Usuario> {
    return this.http
      .post<UsuarioResource>(`${this.baseUrl}/${id}/desactivar`, {})
      .pipe(map((r) => this.assembler.toEntityFromResource(r)));
  }

  assignToSede(id: number, payload: AssignUsuarioToSedeRequest): Observable<Usuario> {
    return this.http
      .post<UsuarioResource>(`${this.baseUrl}/${id}/asignar-sede`, payload)
      .pipe(map((r) => this.assembler.toEntityFromResource(r)));
  }
}
