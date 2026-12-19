import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Lote } from '../../domain/model/lote.entity';
import { EstadoLote } from '../../domain/model/estado-lote.enum';

interface LoteResource {
  id: number;
  bloqueId: number;
  estado: string;
  totalFotos: number;
  fotosSubidas: number;
  creadoEn: string;
}

@Injectable({ providedIn: 'root' })
export class LotesApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}${environment.endpoints.lotes}`;

  listByBloque(bloqueId: number): Observable<Lote[]> {
    return this.http
      .get<LoteResource[]>(this.baseUrl, { params: new HttpParams().set('bloqueId', bloqueId) })
      .pipe(map((lista) => (lista ?? []).map(this.toEntity)));
  }

  getById(id: number): Observable<Lote> {
    return this.http.get<LoteResource>(`${this.baseUrl}/${id}`).pipe(map(this.toEntity));
  }

  create(bloqueId: number): Observable<Lote> {
    return this.http
      .post<LoteResource>(this.baseUrl, { bloqueId })
      .pipe(map(this.toEntity));
  }

  private toEntity = (r: LoteResource): Lote =>
    new Lote(r.id, r.bloqueId, r.estado as EstadoLote, r.totalFotos, r.fotosSubidas, new Date(r.creadoEn));
}
