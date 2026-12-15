import { Component } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';

/**
 * Placeholder for offreTrajet (:8089). The backend module is a bare Spring
 * Boot skeleton today (Application class only, no controller/entity), so this
 * page intentionally performs NO HTTP calls. Replace with the real list/form
 * once the service exposes its REST endpoints under /api/trajet/**.
 */
@Component({
  selector: 'app-trajet-page',
  imports: [MatCardModule, MatIconModule, MatButtonModule, MatListModule],
  template: `
    <div class="page">
      <div class="page-header"><h1>Offres de trajet</h1></div>
      <mat-card appearance="outlined">
        <mat-card-header>
          <mat-icon mat-card-avatar>construction</mat-icon>
          <mat-card-title>Service pas encore implémenté</mat-card-title>
          <mat-card-subtitle>offreTrajet · port 8089 · route gateway <code>/api/trajet/**</code></mat-card-subtitle>
        </mat-card-header>
        <mat-card-content>
          <p>
            Le module <code>BackEnd/Offres_trajet/offreTrajet</code> ne contient pour l’instant que
            <code>OffreTrajetApplication</code> : aucun contrôleur, entité ou endpoint. Cette page est le
            gabarit prêt à brancher dès que l’API existe.
          </p>
          <mat-list>
            <div mat-subheader>À brancher quand le service exposera ses endpoints :</div>
            <mat-list-item><mat-icon matListItemIcon>list</mat-icon><span matListItemTitle>Liste des offres (ville départ → destination, date, prix, places)</span></mat-list-item>
            <mat-list-item><mat-icon matListItemIcon>add_circle</mat-icon><span matListItemTitle>Formulaire de création / édition d’une offre</span></mat-list-item>
            <mat-list-item><mat-icon matListItemIcon>event_seat</mat-icon><span matListItemTitle>Réservation de places par un passager</span></mat-list-item>
          </mat-list>
        </mat-card-content>
        <mat-card-actions>
          <button mat-stroked-button disabled>Créer une offre (bientôt)</button>
        </mat-card-actions>
      </mat-card>
    </div>
  `,
})
export class TrajetPage {}
