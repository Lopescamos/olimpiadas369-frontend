import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, from, Observable, of, switchMap, throwError } from 'rxjs';
import { SesionVencidaService } from '../application/sesion-vencida.service';
import { ApiError } from '../domain/model/api-error';

interface ErrorResource {
  code?: string;
  details?: string;
}

/**
 * Convierte los errores HTTP en `ApiError` y avisa cuando venció la sesión.
 *
 * El backend responde 403 **sin cuerpo** si falta el token o está vencido, y 403 con
 * `code: FORBIDDEN` si el rol no alcanza. Solo el primero cierra la sesión.
 */
export const httpErrorInterceptor: HttpInterceptorFn = (request, next) => {
  const sesionVencida = inject(SesionVencidaService);
  const esLogin = request.url.endsWith('/auth/login');

  return next(request).pipe(
    catchError((error: HttpErrorResponse) =>
      leerCuerpo(error.error).pipe(
        switchMap((cuerpo) => {
          if (!esLogin && (error.status === 401 || (error.status === 403 && cuerpo === null))) {
            sesionVencida.avisar();
          }
          const recurso = typeof cuerpo === 'object' ? cuerpo : null;
          return throwError(
            () => new ApiError(error.status, recurso?.code ?? null, recurso?.details ?? null),
          );
        }),
      ),
    ),
  );
};

/** Las descargas reciben el error como Blob; el resto, como objeto o texto. */
function leerCuerpo(cuerpo: unknown): Observable<ErrorResource | string | null> {
  if (cuerpo instanceof Blob) return from(cuerpo.text().then(interpretar));
  if (typeof cuerpo === 'string') return of(interpretar(cuerpo));
  return of((cuerpo ?? null) as ErrorResource | null);
}

function interpretar(texto: string): ErrorResource | string | null {
  if (!texto.trim()) return null;
  try {
    return JSON.parse(texto) as ErrorResource;
  } catch {
    return texto;
  }
}
