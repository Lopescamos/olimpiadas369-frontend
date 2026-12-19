import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SesionStore } from '../../application/sesion.store';

export const authGuard: CanActivateFn = () =>
  inject(SesionStore).estaAutenticado() || inject(Router).parseUrl('/login');

/** Para el login: quien ya tiene sesión entra directo. */
export const invitadoGuard: CanActivateFn = () =>
  !inject(SesionStore).estaAutenticado() || inject(Router).parseUrl('/app/dashboard');
