import { computed, inject, Injectable, signal } from '@angular/core';
import { NavigationCancel, NavigationEnd, NavigationError, NavigationStart, Router } from '@angular/router';
import { filter } from 'rxjs';

/**
 * Drives the global loading overlay (`<app-loading-overlay>`).
 *
 * Three sources, any of which shows the spinner:
 *  - route navigation (lazy chunks): NavigationStart → End/Cancel/Error
 *  - HTTP calls: only if they take > 350 ms (avoids flicker on fast requests)
 * The initial *boot* is handled separately by the static splash in
 * index.html (`#boot-splash`), removed here via {@link finishBoot} once the
 * app is ready — the splash is visible instantly, before Angular even loads.
 */
@Injectable({ providedIn: 'root' })
export class LoadingService {
  private router = inject(Router);

  readonly routeLoading = signal(false);
  readonly httpLoading = signal(false);
  readonly visible = computed(() => this.routeLoading() || this.httpLoading());

  private pendingRequests = 0;
  private httpTimer: ReturnType<typeof setTimeout> | null = null;
  private bootFinished = false;

  constructor() {
    this.router.events.pipe(
      filter((e): e is NavigationStart | NavigationEnd | NavigationCancel | NavigationError =>
        e instanceof NavigationStart || e instanceof NavigationEnd ||
        e instanceof NavigationCancel || e instanceof NavigationError),
    ).subscribe((e) => this.routeLoading.set(e instanceof NavigationStart));
  }

  /** Called by the HTTP loading interceptor on every /api request. */
  requestStarted(): void {
    this.pendingRequests++;
    if (this.pendingRequests === 1 && !this.httpLoading()) {
      this.httpTimer = setTimeout(() => {
        if (this.pendingRequests > 0) this.httpLoading.set(true);
      }, 350);
    }
  }

  /** Called by the HTTP loading interceptor when a request settles. */
  requestFinished(): void {
    this.pendingRequests = Math.max(0, this.pendingRequests - 1);
    if (this.pendingRequests === 0) {
      if (this.httpTimer) clearTimeout(this.httpTimer);
      this.httpTimer = null;
      this.httpLoading.set(false);
    }
  }

  /** Fades out and removes the static boot splash (#boot-splash in index.html). */
  finishBoot(): void {
    if (this.bootFinished) return;
    this.bootFinished = true;
    const splash = document.getElementById('boot-splash');
    if (!splash) return;
    splash.classList.add('boot-splash--done');
    setTimeout(() => splash.remove(), 550);
  }
}
