import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { EstadoLote } from '../../domain/model/estado-lote.enum';
import { Lote } from '../../domain/model/lote.entity';

interface LoteResource {
  id: number;
  bloqueId: number;
  tutorId: number;
  estado: string;
  totalFotosEsperadas?: number | null;
  totalFotosRecibidas: number;
}

export interface AbrirLoteRequest {
  bloqueId: number;
  tutorId: number;
  totalFotosEsperadas?: number;
}

@Injectable({ providedIn: 'root' })
export class LotesApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}${environment.endpoints.lotes}`;

  getById(id: number): Observable<Lote> {
    return this.http.get<LoteResource>(`${this.baseUrl}/${id}`).pipe(map(toLote));
  }

  abrir(payload: AbrirLoteRequest): Observable<number> {
    return this.http.post<number>(this.baseUrl, payload);
  }
}

function toLote(r: LoteResource): Lote {
  return new Lote(
    r.id,
    r.bloqueId,
    r.tutorId,
    r.estado as EstadoLote,
    r.totalFotosEsperadas ?? null,
    r.totalFotosRecibidas,
  );
}
