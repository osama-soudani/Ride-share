import { Component, inject } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { AuthService, ROLES } from '../../core/auth/auth.service';

interface ServiceCard {
  title: string;
  description: string;
  icon: string;
  link: string;
  service: string;
  roles: readonly string[] | null;
}

const CARDS: ServiceCard[] = [
  {
    title: 'Demandes de course',
    description: 'Créer, suivre et annuler les courses des passagers.',
    icon: 'local_taxi', link: '/courses', service: 'demandeCourse · :8091',
    roles: [ROLES.PASSAGER, ROLES.CHAUFFEUR, ROLES.ADMIN],
  },
  {
    title: 'Offres de trajet',
    description: 'Offres de trajets interurbains (service en attente d’implémentation).',
    icon: 'route', link: '/trajets', service: 'offreTrajet · :8089', roles: null,
  },
  {
    title: 'SOS — Demandes',
    description: 'Dépannage : demandes, dispatch du mécanicien le plus proche, estimation ML.',
    icon: 'sos', link: '/sos/demandes', service: 'sos-service · :8090', roles: null,
  },
  {
    title: 'Paiements & soldes',
    description: 'Soldes chauffeurs, recharges, historique et commissions.',
    icon: 'payments', link: '/payment', service: 'payment-service · :8085',
    roles: [ROLES.CHAUFFEUR, ROLES.ADMIN],
  },
  {
    title: 'Évaluations',
    description: 'Notes 1–5 et moyennes par utilisateur.',
    icon: 'star_rate', link: '/rating/evaluations', service: 'ratingService · :8087', roles: null,
  },
  {
    title: 'Signalements',
    description: 'Signaler un utilisateur et suivre le traitement.',
    icon: 'flag', link: '/rating/signalements', service: 'ratingService · :8087', roles: null,
  },
];

@Component({
  selector: 'app-dashboard',
  imports: [MatCardModule, MatIconModule, RouterLink],
  template: `
    <div class="page">
      <div class="page-header">
        <h1>Tableau de bord</h1>
      </div>
      @if (auth.authenticated()) {
        <p class="hint">
          Connecté en tant que <strong>{{ auth.username() }}</strong>
          @if (auth.userId()) { — <code>sub: {{ auth.userId() }}</code> }
          @if (auth.roles().length) { — rôles : {{ auth.roles().join(', ') }} }
        </p>
      } @else if (auth.devMode()) {
        <p class="hint">Mode dev : Keycloak injoignable, accès anonyme (le payment-service doit tourner avec le profil <code>dev</code>).</p>
      } @else {
        <p class="hint">Non connecté — <a href="javascript:void(0)" (click)="auth.login()">se connecter</a> pour accéder aux services protégés.</p>
      }

      <div class="dashboard-grid">
        @for (card of visibleCards; track card.link) {
          <mat-card class="dashboard-card" [routerLink]="card.link" appearance="outlined">
            <mat-card-header>
              <mat-icon mat-card-avatar>{{ card.icon }}</mat-icon>
              <mat-card-title>{{ card.title }}</mat-card-title>
              <mat-card-subtitle>{{ card.service }}</mat-card-subtitle>
            </mat-card-header>
            <mat-card-content><p>{{ card.description }}</p></mat-card-content>
          </mat-card>
        }
      </div>

      <mat-card appearance="outlined" style="margin-top:16px">
        <mat-card-header><mat-card-title>Routage (via ApiGateway :8086)</mat-card-title></mat-card-header>
        <mat-card-content>
          <p><code>/api/ride-requests</code> · <code>/api/trajet</code> · <code>/api/sos</code> · <code>/api/payment</code> · <code>/api/rating</code></p>
          <p class="hint">Le frontend appelle toujours l’ApiGateway ; les préfixes sont réécrits (RewritePath) vers les chemins internes de chaque service.</p>
        </mat-card-content>
      </mat-card>
    </div>
  `,
})
export class DashboardPage {
  protected auth = inject(AuthService);
  protected get visibleCards(): ServiceCard[] {
    return CARDS.filter((c) => c.roles === null || this.auth.hasAnyRole(c.roles));
  }
}
