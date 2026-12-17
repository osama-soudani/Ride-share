import { Component, computed, effect, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService, ROLES } from './core/auth/auth.service';
import { LoadingService } from './core/loading/loading.service';
import { LoadingOverlay } from './shared/loading-overlay/loading-overlay';

interface NavItem {
  label: string;
  icon: string;
  link: string;
  roles: readonly string[] | null; // null = any authenticated user
}

const NAV: NavItem[] = [
  { label: 'Tableau de bord', icon: 'dashboard', link: '/', roles: null },
  { label: 'Demandes de course', icon: 'local_taxi', link: '/courses', roles: [ROLES.PASSAGER, ROLES.CHAUFFEUR, ROLES.ADMIN] },
  { label: 'Offres de trajet', icon: 'route', link: '/trajets', roles: [ROLES.CHAUFFEUR, ROLES.ADMIN] },
  { label: 'Demandes SOS', icon: 'sos', link: '/sos/demandes', roles: [ROLES.CHAUFFEUR, ROLES.MECANICIEN, ROLES.ADMIN, ROLES.PASSAGER] },
  { label: 'Mécaniciens', icon: 'build', link: '/sos/mecaniciens', roles: [ROLES.MECANICIEN, ROLES.ADMIN] },
  { label: 'Interventions', icon: 'handyman', link: '/sos/interventions', roles: [ROLES.MECANICIEN, ROLES.ADMIN] },
  { label: 'Paiements & soldes', icon: 'payments', link: '/payment', roles: [ROLES.CHAUFFEUR, ROLES.ADMIN] },
  { label: 'Évaluations', icon: 'star_rate', link: '/rating/evaluations', roles: null },
  { label: 'Signalements', icon: 'flag', link: '/rating/signalements', roles: null },
  { label: 'Messages', icon: 'chat', link: '/chat', roles: [ROLES.PASSAGER, ROLES.CHAUFFEUR, ROLES.ADMIN] },
];

@Component({
  templateUrl: './app.html',
  styleUrl: './app.css',
  selector: 'app-root',
  imports: [
    RouterOutlet, RouterLink, RouterLinkActive,
    MatSidenavModule, MatToolbarModule, MatButtonModule, MatIconModule, MatListModule, MatChipsModule, MatTooltipModule,
    LoadingOverlay,
  ],
})
export class App {
  protected auth = inject(AuthService);
  protected visibleNav = computed(() =>
    NAV.filter((i) => i.roles === null || this.auth.hasAnyRole(i.roles)),
  );

  constructor() {
    const loading = inject(LoadingService);
    // Once Keycloak init settles, fade out the static boot splash (index.html).
    effect(() => {
      if (this.auth.ready()) loading.finishBoot();
    });
  }
}
