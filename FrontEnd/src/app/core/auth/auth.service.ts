import { Injectable, inject, signal } from '@angular/core';
import Keycloak from 'keycloak-js';
import { environment } from '../../../environments/environment';

export const ROLES = {
  ADMIN: 'ADMIN',
  CHAUFFEUR: 'CHAUFFEUR',
  PASSAGER: 'PASSAGER',
  MECANICIEN: 'MECANICIEN',
} as const;

/**
 * Thin wrapper around keycloak-js (Authentication Code + PKCE, public client).
 *
 * Dev fallback: if Keycloak is disabled or unreachable at startup, the app
 * switches to `devMode` instead of blocking — every guard passes and no
 * Authorization header is sent. Local backend services must be started with
 * their `dev` profile so the unauthenticated development requests are accepted.
 * In production (Keycloak up), `devMode` stays false and guards enforce login.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly keycloak = new Keycloak({
    url: environment.keycloak.url,
    realm: environment.keycloak.realm,
    clientId: environment.keycloak.clientId,
  });

  readonly ready = signal(false);
  readonly authenticated = signal(false);
  /** True when Keycloak is disabled/unreachable — guards pass, no token is sent. */
  readonly devMode = signal(false);
  readonly username = signal<string>('');
  /** JWT `sub` claim. NOTE: payment-service expects this to be the driverId (UUID). */
  readonly userId = signal<string>('');
  readonly roles = signal<string[]>([]);

  async init(): Promise<void> {
    if (!environment.keycloak.enabled) {
      this.devMode.set(true);
      this.ready.set(true);
      return;
    }
    try {
      const authenticated = await this.keycloak.init({
        onLoad: 'check-sso',
        pkceMethod: 'S256',
        silentCheckSsoRedirectUri: `${window.location.origin}/silent-check-sso.html`,
        checkLoginIframe: false,
      });
      this.keycloak.onTokenExpired = () => {
        this.keycloak.updateToken(30).catch(() => this.login());
      };
      this.syncFromToken(authenticated);
    } catch (err) {
      console.warn('[auth] Keycloak unreachable, falling back to anonymous dev mode.', err);
      this.devMode.set(true);
      this.authenticated.set(false);
    } finally {
      this.ready.set(true);
    }
  }

  private syncFromToken(authenticated: boolean): void {
    this.authenticated.set(authenticated);
    const parsed: any = this.keycloak.tokenParsed;
    this.userId.set(parsed?.sub ?? '');
    this.username.set(parsed?.preferred_username ?? parsed?.email ?? '');
    const realmRoles: string[] = parsed?.realm_access?.roles ?? [];
    const clientRoles: string[] =
      parsed?.resource_access?.[environment.keycloak.clientId]?.roles ?? [];
    this.roles.set([...new Set([...realmRoles, ...clientRoles].map((r) => r.toUpperCase()))]);
  }

  get token(): string | undefined {
    return this.devMode() ? undefined : this.keycloak.token;
  }

  async ensureFreshToken(): Promise<string | undefined> {
    if (this.devMode() || !this.authenticated()) return this.token;
    try {
      if (this.keycloak.isTokenExpired(30)) {
        await this.keycloak.updateToken(30);
        this.syncFromToken(true);
      }
    } catch {
      /* interceptor will surface a 401 if the token is really gone */
    }
    return this.keycloak.token;
  }

  hasRole(role: string): boolean {
    if (this.devMode()) return true;
    const r = role.toUpperCase();
    return this.roles().includes('ADMIN') || this.roles().includes(r);
  }

  hasAnyRole(roles: readonly string[]): boolean {
    if (this.devMode()) return true;
    if (this.roles().includes('ADMIN')) return true;
    return roles.some((r) => this.roles().includes(r.toUpperCase()));
  }

  login(redirectUri?: string): void {
    if (this.devMode()) return;
    void this.keycloak.login({ redirectUri: redirectUri ?? window.location.href });
  }

  register(): void {
    if (this.devMode()) return;
    void this.keycloak.createRegisterUrl({}).then((url) => window.location.assign(url));
  }

  logout(): void {
    if (this.devMode()) {
      this.authenticated.set(false);
      return;
    }
    void this.keycloak.logout({ redirectUri: `${window.location.origin}/` });
  }
}

/** Convenience for guards/components. */
export function injectAuth(): AuthService {
  return inject(AuthService);
}
