import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

/** Genera el Excel server-side (Apache POI) con la plantilla exacta — ver sección 5. */
@Injectable({ providedIn: 'root' })
export class ExportacionApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}${environment.endpoints.exportacion}`;

  exportarBloque(bloqueId: number): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/bloques/${bloqueId}`, { responseType: 'blob' });
  }

  exportarSede(sedeId: number): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/sedes/${sedeId}`, { responseType: 'blob' });
  }
}
