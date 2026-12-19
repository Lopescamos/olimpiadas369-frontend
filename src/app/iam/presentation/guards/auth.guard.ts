import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthenticationApi } from '../../infrastructure/authentication-api/authentication-api';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthenticationApi);
  const router = inject(Router);
  if (auth.getToken()) return true;
  router.navigateByUrl('/login');
  return false;
};
