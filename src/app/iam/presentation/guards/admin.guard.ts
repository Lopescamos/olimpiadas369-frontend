import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { CurrentUserService } from '../current-user.service';
import { NotificationService } from '../../../shared/presentation/services/notification.service';

export const adminGuard: CanActivateFn = () => {
  const currentUser = inject(CurrentUserService);
  const router = inject(Router);
  const notifier = inject(NotificationService);
  if (currentUser.isAdmin()) return true;
  notifier.error('Esta sección es solo para administradores.');
  router.navigateByUrl('/app/dashboard');
  return false;
};
