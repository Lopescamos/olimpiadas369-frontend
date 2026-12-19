import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../environments/environment';

/** Catálogo de apellidos comunes — ayuda en la corrección manual (sección 4 del contexto). */
@Injectable({ providedIn: 'root' })
export class ApellidosApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}${environment.endpoints.apellidosComunes}`;

  /** Sugerencias por coincidencia aproximada contra el catálogo global. */
  sugerencias(query: string): Observable<string[]> {
    return this.http
      .get<{ apellidos: string[] }>(`${this.baseUrl}/sugerencias`, { params: { q: query } })
      .pipe(map((r) => r.apellidos ?? []));
  }

  /** Sugerencias cruzadas contra el historial del bloque "par" del mismo grado (modo 2). */
  sugerenciasDeBloquePar(bloqueId: number, query: string): Observable<
    { nombre: string; apellidos: string; colegio: string }[]
  > {
    return this.http
      .get<{ coincidencias: { nombre: string; apellidos: string; colegio: string }[] }>(
        `${this.baseUrl}/historial-par`,
        { params: { bloqueId, q: query } },
      )
      .pipe(map((r) => r.coincidencias ?? []));
  }
}
