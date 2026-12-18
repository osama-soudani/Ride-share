import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormsModule, NgModel, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router } from '@angular/router';
import { apiErrorMessage } from '../../core/utils/api-error';
import { TrajetService, OffreTrajet } from './trajet.service';
import { MatProgressSpinner } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-trajet-page',
  templateUrl: './trajet-page.html',
  styleUrl: './trajet-page.css',
  imports: [
    ReactiveFormsModule,
    DatePipe,
    MatCardModule, MatTableModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule,FormsModule,DecimalPipe,MatProgressSpinner
  ],
})
export class TrajetPage implements OnInit {
  private trajet = inject(TrajetService);
  private snack = inject(MatSnackBar);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  offres = signal<OffreTrajet[]>([]);
  peutVoir = signal<{ allowed: boolean; currentBalance: number; minimumRequired: number } | null>(null);
  erreur = signal('');
  chargement = signal(false);

  driverId = '';
  columns = ['id', 'villeDepart', 'villeDestination', 'prix', 'statut', 'dateExp', 'actions'];

  ngOnInit(): void {
    const saved = localStorage.getItem('trajet_driver_id');
    if (saved) {
      this.driverId = saved;
      this.verifierPeutVoir();
      this.chargerOffres();
    }
  }

  setDriverId(id: string): void {
    this.driverId = id.trim();
    localStorage.setItem('trajet_driver_id', this.driverId);
    this.verifierPeutVoir();
    this.chargerOffres();
  }

  verifierPeutVoir(): void {
    if (!this.driverId) return;
    this.chargement.set(true);
    this.trajet.peutVoirLesCourses(this.driverId).subscribe({
      next: (r) => { this.peutVoir.set(r); this.erreur.set(''); this.chargement.set(false); },
      error: (e) => { this.erreur.set(apiErrorMessage(e)); this.chargement.set(false); },
    });
  }

  chargerOffres(): void {
    if (!this.driverId) return;
    this.chargement.set(true);
    this.trajet.listerOffres(this.driverId).subscribe({
      next: (data) => { this.offres.set(data); this.erreur.set(''); this.chargement.set(false); },
      error: (e) => { this.erreur.set(apiErrorMessage(e)); this.chargement.set(false); },
    });
  }

  goToPayment(): void {
    void this.router.navigate(['/payment']);
  }

  creerOffre(): void {
    if (!this.driverId) { this.erreur.set('Driver ID requis.'); return; }
    if (!this.peutVoir()?.allowed) { this.erreur.set('Solde insuffisant pour publier une offre.'); return; }

    const villeDepart = prompt('Ville de départ :', 'Tunis');
    if (!villeDepart) return;
    const villeDestination = prompt('Ville de destination :', 'Sfax');
    if (!villeDestination) return;
    const prixAttendu = parseFloat(prompt('Prix attendu (TND) :', '10') || '0');
    if (!prixAttendu || prixAttendu <= 0) return;

    const prixAttenduRC = prixAttendu * 100; // TND -> RC

    this.trajet.creerOffre({
      driverId: this.driverId,
      villeDepart,
      villeDestination,
      prixAttendu: prixAttenduRC,
      dateExpiration: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    }).subscribe({
      next: () => {
        this.snack.open('Offre publiée — 50 RC prélevés', undefined, { duration: 2500 });
        this.chargerOffres();
        this.verifierPeutVoir();
      },
      error: (e) => this.erreur.set(apiErrorMessage(e)),
    });
  }

  terminerRide(offre: OffreTrajet): void {
    const courseId = prompt(`ID de la course pour l'offre #${offre.id}:`);
    if (!courseId) return;
    const montantGagneTND = parseFloat(prompt(`Montant gagné (TND) pour l'offre #${offre.id}:`) || '0');
    if (!montantGagneTND || montantGagneTND <= 0) return;

    this.trajet.terminerRide({
      driverId: this.driverId,
      courseId: courseId.trim(),
      montantGagne: montantGagneTND * 100, // TND -> RC
    }).subscribe({
      next: () => {
        this.snack.open('Ride terminé — commission (10%) prélevée', undefined, { duration: 2500 });
        this.chargerOffres();
        this.verifierPeutVoir();
      },
      error: (e) => this.erreur.set(apiErrorMessage(e)),
    });
  }
}
