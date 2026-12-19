import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';

interface SignedUrlResource {
  url: string;
  expiresInSeconds: number;
}

/** La captura habitual es la app móvil; la web sube fotos como respaldo y para reemplazarlas. */
@Injectable({ providedIn: 'root' })
export class ImagenesApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}${environment.endpoints.imagenes}`;

  /** Una foto por petición. Responde el id de la imagen. */
  subir(loteId: number, ordenEnLote: number, archivo: File): Observable<number> {
    return this.http.post<number>(this.baseUrl, conArchivo(archivo), {
      params: { loteId, ordenEnLote },
    });
  }

  /** Responde el id de la imagen nueva; la original se conserva. */
  reemplazar(imagenId: number, archivo: File): Observable<number> {
    return this.http.post<number>(`${this.baseUrl}/${imagenId}/reemplazar`, conArchivo(archivo));
  }

  /** Versión con DNI y celular tapados. La URL no vence: no guardarla ni compartirla. */
  urlCensurada(imagenId: number): Observable<string> {
    return this.http
      .get<SignedUrlResource>(`${this.baseUrl}/${imagenId}/signed-url`)
      .pipe(map((r) => r.url));
  }
}

function conArchivo(archivo: File): FormData {
  const form = new FormData();
  form.append('file', archivo, archivo.name);
  return form;
}
