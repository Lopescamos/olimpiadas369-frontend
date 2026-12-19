import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ExportacionApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}${environment.endpoints.exportacion}`;

  /** Excel con las fichas confirmadas del bloque. Responde 422 si no hay ninguna. */
  bloque(bloqueId: number): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/bloques/${bloqueId}.xlsx`, { responseType: 'blob' });
  }
}
