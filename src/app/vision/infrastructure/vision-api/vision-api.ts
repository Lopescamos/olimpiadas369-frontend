import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class VisionApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}${environment.endpoints.vision}`;

  /** Lee la foto censurada y crea su ficha. Responde el id del registro. Subirla no lo dispara solo. */
  procesarImagen(imagenId: number): Observable<number> {
    return this.http.post<number>(`${this.baseUrl}/procesar-imagen/${imagenId}`, null);
  }
}
