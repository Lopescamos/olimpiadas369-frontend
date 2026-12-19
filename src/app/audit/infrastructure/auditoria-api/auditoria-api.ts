import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { AuditoriaAccion } from '../../domain/model/auditoria-accion.entity';

interface AuditoriaAccionResource {
  id: number;
  usuarioId?: number | null;
  accion: string;
  entidad: string;
  entidadId?: number | null;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class AuditoriaApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}${environment.endpoints.auditoria}`;

  porUsuario(usuarioId: number): Observable<AuditoriaAccion[]> {
    return this.http
      .get<AuditoriaAccionResource[]>(`${this.baseUrl}/usuario/${usuarioId}`)
      .pipe(map((lista) => lista.map(toAccion)));
  }

  porEntidad(entidad: string, entidadId: number): Observable<AuditoriaAccion[]> {
    return this.http
      .get<AuditoriaAccionResource[]>(this.baseUrl, { params: { entidad, entidadId } })
      .pipe(map((lista) => lista.map(toAccion)));
  }
}

function toAccion(r: AuditoriaAccionResource): AuditoriaAccion {
  return new AuditoriaAccion(
    r.id,
    r.usuarioId ?? null,
    r.accion,
    r.entidad,
    r.entidadId ?? null,
    new Date(r.createdAt),
  );
}
