import { Component, computed, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService, ROLES } from './core/auth/auth.service';

interface NavItem {
  label: string;
  icon: string;
  link: string;
  roles: readonly string[] | null; // null = any authenticated user
}

const NAV: NavItem[] = [
  { label: 'Tableau de bord', icon: 'dashboard', link: '/', roles: null },
  { label: 'Demandes de course', icon: 'local_taxi', link: '/courses', roles: [ROLES.PASSAGER, ROLES.CHAUFFEUR, ROLES.ADMIN] },
  { label: 'Offres de trajet', icon: 'route', link: '/trajets', roles: null },
  { label: 'Demandes SOS', icon: 'sos', link: '/sos/demandes', roles: [ROLES.CHAUFFEUR, ROLES.MECANICIEN, ROLES.ADMIN, ROLES.PASSAGER] },
  { label: 'Mécaniciens', icon: 'build', link: '/sos/mecaniciens', roles: [ROLES.MECANICIEN, ROLES.ADMIN] },
  { label: 'Interventions', icon: 'handyman', link: '/sos/interventions', roles: [ROLES.MECANICIEN, ROLES.ADMIN] },
  { label: 'Paiements & soldes', icon: 'payments', link: '/payment', roles: [ROLES.CHAUFFEUR, ROLES.ADMIN] },
  { label: 'Évaluations', icon: 'star_rate', link: '/rating/evaluations', roles: null },
  { label: 'Signalements', icon: 'flag', link: '/rating/signalements', roles: null },
];

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet, RouterLink, RouterLinkActive,
    MatSidenavModule, MatToolbarModule, MatButtonModule, MatIconModule, MatListModule, MatChipsModule, MatTooltipModule,
  ],
  template: `
    <mat-sidenav-container style="height: 100vh">
      <mat-sidenav mode="side" opened style="width: 260px">
        <mat-toolbar color="primary">
          <mat-icon>directions_car</mat-icon>
          <span style="margin-left: 8px">RideShare</span>
        </mat-toolbar>
        <mat-nav-list>
          @for (item of visibleNav(); track item.link) {
            <a mat-list-item [routerLink]="item.link" routerLinkActive="active-link" [routerLinkActiveOptions]="{ exact: item.link === '/' }">
              <mat-icon matListItemIcon>{{ item.icon }}</mat-icon>
              <span matListItemTitle>{{ item.label }}</span>
            </a>
          }
        </mat-nav-list>
      </mat-sidenav>

      <mat-sidenav-content>
        <mat-toolbar>
          <span>RideShare — ESprit</span>
          <span class="spacer"></span>
          @if (auth.devMode()) {
            <mat-chip>Mode dev — Keycloak injoignable</mat-chip>
          } @else if (auth.authenticated()) {
            <span style="font-size:.9rem; margin-right:8px">{{ auth.username() }}</span>
            @for (role of auth.roles(); track role) {
              <mat-chip style="margin-right:4px">{{ role }}</mat-chip>
            }
            <button mat-icon-button (click)="auth.logout()" matTooltip="Se déconnecter">
              <mat-icon>logout</mat-icon>
            </button>
          } @else {
            <button mat-button (click)="auth.login()">Se connecter</button>
            <button mat-flat-button color="primary" (click)="auth.register()">Créer un compte</button>
          }
        </mat-toolbar>
        <router-outlet />
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [`.active-link { background: rgba(25,118,210,.12); }`],
})
export class App {
  protected auth = inject(AuthService);
  protected visibleNav = computed(() =>
    NAV.filter((i) => i.roles === null || this.auth.hasAnyRole(i.roles)),
  );
}
