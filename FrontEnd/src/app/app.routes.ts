import { Routes } from '@angular/router';
import { authGuard, roleGuard } from './core/auth/auth.guard';
import { ROLES } from './core/auth/auth.service';
import { DashboardPage } from './features/dashboard/dashboard-page';

// Feature pages are lazy-loaded (loadComponent) to keep the initial bundle small.
export const routes: Routes = [
  { path: '', component: DashboardPage, canActivate: [authGuard] },

  // demandeCourse (:8091 via lb://demandeCourse)
  {
    path: 'courses',
    loadComponent: () => import('./features/rides/pages/ride-request-list-page').then((m) => m.RideRequestListPage),
    canActivate: [roleGuard([ROLES.PASSAGER, ROLES.CHAUFFEUR, ROLES.ADMIN])],
  },
  {
    path: 'courses/new',
    loadComponent: () => import('./features/rides/pages/ride-request-form-page').then((m) => m.RideRequestFormPage),
    canActivate: [roleGuard([ROLES.PASSAGER, ROLES.ADMIN])],
  },
  {
    path: 'courses/:id/edit',
    loadComponent: () => import('./features/rides/pages/ride-request-form-page').then((m) => m.RideRequestFormPage),
    canActivate: [roleGuard([ROLES.PASSAGER, ROLES.ADMIN])],
  },

  // Chauffeur offer management.
  {
    path: 'trajets/new',
    loadComponent: () => import('./features/trajet/pages/offre-trajet-form-page').then((m) => m.OffreTrajetFormPage),
    canActivate: [roleGuard([ROLES.CHAUFFEUR, ROLES.ADMIN])],
  },
  {
    path: 'trajets/:id/edit',
    loadComponent: () => import('./features/trajet/pages/offre-trajet-form-page').then((m) => m.OffreTrajetFormPage),
    canActivate: [roleGuard([ROLES.CHAUFFEUR, ROLES.ADMIN])],
  },
  {
    path: 'trajets',
    loadComponent: () => import('./features/trajet/trajet-page').then((m) => m.TrajetPage),
    canActivate: [roleGuard([ROLES.CHAUFFEUR, ROLES.ADMIN])],
  },

  // sos-service (:8090)
  {
    path: 'sos/demandes',
    loadComponent: () => import('./features/sos/pages/demande-sos-list-page').then((m) => m.DemandeSosListPage),
    canActivate: [authGuard],
  },
  {
    path: 'sos/mecaniciens',
    loadComponent: () => import('./features/sos/pages/mecanicien-list-page').then((m) => m.MecanicienListPage),
    canActivate: [roleGuard([ROLES.MECANICIEN, ROLES.ADMIN])],
  },
  {
    path: 'sos/interventions',
    loadComponent: () => import('./features/sos/pages/intervention-list-page').then((m) => m.InterventionListPage),
    canActivate: [roleGuard([ROLES.MECANICIEN, ROLES.ADMIN])],
  },

  // payment-service (:8085)
  {
    path: 'payment',
    loadComponent: () => import('./features/payment/pages/payment-page').then((m) => m.PaymentPage),
    canActivate: [roleGuard([ROLES.CHAUFFEUR, ROLES.ADMIN])],
  },

  // ratingService (:8087)
  {
    path: 'rating/evaluations',
    loadComponent: () => import('./features/rating/pages/evaluation-list-page').then((m) => m.EvaluationListPage),
    canActivate: [authGuard],
  },
  {
    path: 'rating/signalements',
    loadComponent: () => import('./features/rating/pages/signalement-list-page').then((m) => m.SignalementListPage),
    canActivate: [authGuard],
  },

  // chat-service (:8083) — conversations + real-time messaging
  {
    path: 'chat',
    loadComponent: () => import('./features/chat/pages/conversation-list-page/conversation-list-page').then((m) => m.ConversationListPage),
    canActivate: [authGuard],
  },
  {
    path: 'chat/:id',
    loadComponent: () => import('./features/chat/pages/chat-window-page/chat-window-page').then((m) => m.ChatWindowPage),
    canActivate: [authGuard],
  },

  // Backwards-compatible redirects (previous ride-request routes)
  { path: 'new', redirectTo: '/courses/new' },
  { path: 'edit/:id', redirectTo: '/courses/:id/edit' },

  { path: '**', redirectTo: '/' },
];
