import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface ReprocesarResponse {
  registroId: number;
  estado: string;
  confianzaGlobal: number;
}

/** Orquesta el reproceso de una ficha por el proveedor de visión (server-side). */
@Injectable({ providedIn: 'root' })
export class VisionApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}${environment.endpoints.vision}`;

  reprocesarRegistro(registroId: number): Observable<ReprocesarResponse> {
    return this.http.post<ReprocesarResponse>(`${this.baseUrl}/registros/${registroId}/reprocesar`, {});
  }
}
