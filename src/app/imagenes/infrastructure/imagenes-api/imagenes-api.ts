import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../environments/environment';

export interface SubidaLoteResponse {
  loteId: number;
  totalFotos: number;
  fotosRecibidas: number;
}

export interface SignedUrlResponse {
  url: string;
  expiresAt: string;
}

/**
 * API de imágenes — en producción la captura real la hace Flutter.
 * Esta pantalla web es para subida manual de respaldo y para "editar foto"
 * de una ficha ya existente (ver sección 9.10 del contexto).
 */
@Injectable({ providedIn: 'root' })
export class ImagenesApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}${environment.endpoints.imagenes}`;

  subirLote(bloqueId: number, archivos: File[]): Observable<SubidaLoteResponse> {
    const form = new FormData();
    form.append('bloqueId', String(bloqueId));
    archivos.forEach((f) => form.append('archivos', f, f.name));
    return this.http.post<SubidaLoteResponse>(`${this.baseUrl}/lote`, form);
  }

  reemplazarFoto(registroId: number, archivo: File): Observable<SubidaLoteResponse> {
    const form = new FormData();
    form.append('archivo', archivo, archivo.name);
    return this.http.post<SubidaLoteResponse>(`${this.baseUrl}/registro/${registroId}/reemplazar`, form);
  }

  signedUrl(imagenId: number): Observable<string> {
    return this.http
      .get<SignedUrlResponse>(`${this.baseUrl}/${imagenId}/signed-url`)
      .pipe(map((r) => r.url));
  }
}
