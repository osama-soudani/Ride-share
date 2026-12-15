import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

/** Requires a Keycloak session (passes automatically in devMode fallback). */
export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  if (auth.devMode() || auth.authenticated()) return true;
  auth.login();
  return false;
};

/** Requires one of the given realm roles (ADMIN always passes; devMode passes). */
export function roleGuard(roles: readonly string[]): CanActivateFn {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);
    if (auth.devMode()) return true;
    if (!auth.authenticated()) {
      auth.login();
      return false;
    }
    if (auth.hasAnyRole(roles)) return true;
    return router.createUrlTree(['/'], { queryParams: { denied: roles.join(',') } });
  };
}
