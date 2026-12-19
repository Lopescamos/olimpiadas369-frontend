import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { NotificationService } from '../../../shared/application/notification.service';
import { SesionStore } from '../../application/sesion.store';

export const adminGuard: CanActivateFn = () => {
  const router = inject(Router);
  const notifier = inject(NotificationService);
  if (inject(SesionStore).esAdmin()) return true;
  notifier.error('Esta sección es solo para administradores.');
  return router.parseUrl('/app/dashboard');
};
