import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { TokenStorage } from './token-storage';

/** Agrega el token solo a las peticiones de nuestra API, nunca a otros servidores. */
export const authTokenInterceptor: HttpInterceptorFn = (request, next) => {
  const token = inject(TokenStorage).leer();
  const esLogin = request.url.endsWith('/auth/login');
  if (!token || esLogin || !request.url.startsWith(environment.apiBaseUrl)) return next(request);
  return next(request.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};
