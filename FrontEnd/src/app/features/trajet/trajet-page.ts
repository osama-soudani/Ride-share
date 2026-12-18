import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';
import { apiErrorMessage } from '../../core/utils/api-error';
import { ConfirmDialog } from '../../shared/confirm-dialog/confirm-dialog';
import { OffreTrajet, StatutOffre } from './models/offre-trajet.model';
import { OffreTrajetService } from './services/offre-trajet.service';

@Component({
  templateUrl: './trajet-page.html',
  styleUrl: './trajet-page.css',
  selector: 'app-trajet-page',
  imports: [
    DatePipe, DecimalPipe, RouterLink, MatButtonModule, MatCardModule,
    MatIconModule, MatProgressSpinnerModule, MatTableModule,
  ],
})
export class TrajetPage implements OnInit {
  private readonly service = inject(OffreTrajetService);
  private readonly dialog = inject(MatDialog);
  private readonly snack = inject(MatSnackBar);

  protected readonly offres = signal<OffreTrajet[]>([]);
  protected readonly erreur = signal('');
  protected readonly chargement = signal(false);
  protected readonly columns = ['trajet', 'depart', 'places', 'prix', 'statut', 'actions'];

  ngOnInit(): void {
    this.charger();
  }

  protected charger(): void {
    this.chargement.set(true);
    this.service.mesOffres().subscribe({
      next: (offres) => {
        this.offres.set(offres);
        this.erreur.set('');
        this.chargement.set(false);
      },
      error: (error) => {
        this.erreur.set(apiErrorMessage(error));
        this.chargement.set(false);
      },
    });
  }

  protected changerStatut(offre: OffreTrajet, statut: StatutOffre): void {
    const label = this.statutLabel(statut);
    const apply = () => {
      this.service.changerStatut(offre.id, statut).subscribe({
        next: () => {
          this.snack.open(`Statut mis à jour : ${label}`, undefined, { duration: 2500 });
          this.charger();
        },
        error: (error) => this.erreur.set(apiErrorMessage(error)),
      });
    };

    if (statut !== 'ANNULEE') {
      apply();
      return;
    }

    this.dialog.open(ConfirmDialog, {
      data: {
        title: 'Annuler l’offre',
        message: `Annuler l’offre ${offre.origine.ville} → ${offre.destination.ville} ?`,
        confirmLabel: 'Annuler',
      },
    }).afterClosed().subscribe((confirmed) => {
      if (confirmed) apply();
    });
  }

  protected statutLabel(statut: StatutOffre): string {
    return {
      OUVERTE: 'OUVERTE',
      COMPLETE: 'COMPLÈTE',
      EN_COURS: 'EN COURS',
      TERMINEE: 'TERMINÉE',
      ANNULEE: 'ANNULÉE',
    }[statut];
  }

  protected supprimer(offre: OffreTrajet): void {
    this.dialog.open(ConfirmDialog, {
      data: {
        title: 'Supprimer l’offre',
        message: `Supprimer l’offre ${offre.origine.ville} → ${offre.destination.ville} ?`,
        confirmLabel: 'Supprimer',
      },
    }).afterClosed().subscribe((confirmed) => {
      if (!confirmed) return;
      this.service.supprimer(offre.id).subscribe({
        next: () => {
          this.snack.open('Offre supprimée', undefined, { duration: 2500 });
          this.charger();
        },
        error: (error) => this.erreur.set(apiErrorMessage(error)),
      });
    });
  }
}
