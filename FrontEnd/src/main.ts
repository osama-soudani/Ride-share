// Polyfill for sockjs-client which references Node.js `global` in the browser
(window as any).global = window;

import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';

bootstrapApplication(App, appConfig)
  .then(() => {
    // Failsafe: normally LoadingService.finishBoot() fades the splash out as
    // soon as Keycloak init settles; make sure it never gets stuck on screen.
    setTimeout(() => document.getElementById('boot-splash')?.remove(), 1500);
  })
  .catch((err) => console.error(err));
