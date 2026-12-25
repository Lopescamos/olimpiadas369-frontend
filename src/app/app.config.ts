import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding, withPreloading } from '@angular/router';
import { routes } from './app.routes';
import { PrecargaDePantallas } from './precarga-de-pantallas';
import { authTokenInterceptor } from './iam/infrastructure/authentication-api/auth-token.interceptor';
import { httpErrorInterceptor } from './shared/infrastructure/http-error.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(withInterceptors([authTokenInterceptor, httpErrorInterceptor])),
    provideRouter(routes, withComponentInputBinding(), withPreloading(PrecargaDePantallas)),
  ],
};
