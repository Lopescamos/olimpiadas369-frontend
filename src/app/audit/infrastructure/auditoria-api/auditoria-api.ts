import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { AuditoriaAccion } from '../../domain/model/auditoria-accion.entity';

interface AuditoriaAccionResource {
  id: number;
  usuarioId: number;
  usuarioNombre: string;
  accion: string;
  entidad: string;
  entidadId: number | null;
  detalle: string | null;
  ocurridoEn: string;
}

@Injectable({ providedIn: 'root' })
export class AuditoriaApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}${environment.endpoints.auditoria}`;

  listRecientes(limit = 100, entidad?: string): Observable<AuditoriaAccion[]> {
    let params = new HttpParams().set('limit', limit);
    if (entidad) params = params.set('entidad', entidad);
    return this.http.get<AuditoriaAccionResource[]>(this.baseUrl, { params }).pipe(
      map((lista) =>
        (lista ?? []).map(
          (r) =>
            new AuditoriaAccion(
              r.id,
              r.usuarioId,
              r.usuarioNombre,
              r.accion,
              r.entidad,
              r.entidadId,
              r.detalle,
              new Date(r.ocurridoEn),
            ),
        ),
      ),
    );
  }
}
