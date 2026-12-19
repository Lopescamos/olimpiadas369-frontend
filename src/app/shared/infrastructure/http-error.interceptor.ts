import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { NotificationService } from '../presentation/services/notification.service';

/**
 * Captura errores HTTP transversales:
 *  - 401 → logout y envía a /login
 *  - 403 → notifica permiso denegado
 *  - 5xx → notifica error de servidor
 * El componente recibe el error y puede mostrar detalles específicos.
 */
export const httpErrorInterceptor: HttpInterceptorFn = (request, next) => {
  const router = inject(Router);
  const notifier = inject(NotificationService);

  return next(request).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        localStorage.clear();
        router.navigateByUrl('/login');
      } else if (error.status === 403) {
        notifier.error('No tienes permiso para realizar esta acción.');
      } else if (error.status >= 500) {
        notifier.error('Error del servidor. Intenta nuevamente en unos minutos.');
      }
      return throwError(() => error);
    }),
  );
};
