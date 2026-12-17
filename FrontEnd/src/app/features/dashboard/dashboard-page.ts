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
    description: 'Créer et gérer les offres de trajets publiées par le chauffeur.',
    icon: 'route', link: '/trajets', service: 'offreTrajet · :8088',
    roles: [ROLES.CHAUFFEUR, ROLES.ADMIN],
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
  templateUrl: './dashboard-page.html',
  styleUrl: './dashboard-page.css',
  selector: 'app-dashboard',
  imports: [MatCardModule, MatIconModule, RouterLink],
})
export class DashboardPage {
  protected auth = inject(AuthService);
  protected get visibleCards(): ServiceCard[] {
    return CARDS.filter((c) => c.roles === null || this.auth.hasAnyRole(c.roles));
  }
}
