import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, from, switchMap, throwError } from 'rxjs';
import { AuthService } from './auth.service';

/** Attaches the Keycloak access token (Bearer) to every /api call. */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  if (!req.url.startsWith('/api') && !req.url.includes('/api/')) {
    return next(req);
  }
  return from(auth.ensureFreshToken()).pipe(
    switchMap((token) =>
      next(token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req),
    ),
    catchError((err) => {
      if (err?.status === 401 && auth.authenticated()) auth.login();
      return throwError(() => err);
    }),
  );
};
