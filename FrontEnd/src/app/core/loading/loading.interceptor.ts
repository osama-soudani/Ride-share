import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { finalize } from 'rxjs';
import { LoadingService } from './loading.service';

/** Shows the loading overlay for slow /api calls (see LoadingService). */
export const loadingInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.includes('/api/')) return next(req);
  const loading = inject(LoadingService);
  loading.requestStarted();
  return next(req).pipe(finalize(() => loading.requestFinished()));
};
