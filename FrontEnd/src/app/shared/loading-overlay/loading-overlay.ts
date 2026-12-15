import { Component, inject } from '@angular/core';
import { LoadingService } from '../../core/loading/loading.service';

/**
 * Full-screen translucent loading overlay: spinning circle on a blurred,
 * semi-transparent dark background. Shown during slow route/API loads
 * (see LoadingService) — the initial boot splash lives in index.html.
 */
@Component({
  selector: 'app-loading-overlay',
  templateUrl: './loading-overlay.html',
  styleUrl: './loading-overlay.css',
})
export class LoadingOverlay {
  protected loading = inject(LoadingService);
}
