import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { Colegio } from '../../domain/model/colegio.entity';

interface ColegioResource {
  id: number;
  nombre: string;
}

@Injectable({ providedIn: 'root' })
export class ColegiosApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}${environment.endpoints.colegios}`;

  listAll(): Observable<Colegio[]> {
    return this.http
      .get<ColegioResource[]>(this.baseUrl)
      .pipe(map((lista) => (lista ?? []).map((r) => new Colegio(r.id, r.nombre))));
  }

  /** Búsqueda aproximada — para el autocompletado en la pantalla de corrección manual. */
  search(query: string): Observable<Colegio[]> {
    return this.http
      .get<ColegioResource[]>(`${this.baseUrl}/buscar`, { params: { q: query } })
      .pipe(map((lista) => (lista ?? []).map((r) => new Colegio(r.id, r.nombre))));
  }

  create(nombre: string): Observable<Colegio> {
    return this.http
      .post<ColegioResource>(this.baseUrl, { nombre })
      .pipe(map((r) => new Colegio(r.id, r.nombre)));
  }
}
