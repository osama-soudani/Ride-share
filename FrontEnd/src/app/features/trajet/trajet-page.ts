import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { apiErrorMessage } from '../../core/utils/api-error';
import { ConfirmDialog } from '../../shared/confirm-dialog/confirm-dialog';
import { OffreTrajet, TrajetService } from './trajet.service';
import { MatListModule } from '@angular/material/list';

@Component({
  selector: 'app-trajet-page',
  templateUrl: './trajet-page.html',
  styleUrl: './trajet-page.css',
  imports: [
    ReactiveFormsModule,
    MatCardModule, MatTableModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatSelectModule,MatListModule
  ],
})
export class TrajetPage implements OnInit {
  private trajet = inject(TrajetService);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);
  private fb = inject(FormBuilder);

  offres = signal<OffreTrajet[]>([]);
  peutVoir = signal<{ allowed: boolean; currentBalance: number; minimumRequired: number } | null>(null);
  erreur = signal('');
  chargement = signal(false);

  driverId = '';
  offreForm = this.fb.nonNullable.group({
    villeDepart: ['', Validators.required],
    villeDestination: ['', Validators.required],
    prixAttendu: [0, [Validators.required, Validators.min(0.01)]],
    dateExpiration: ['', Validators.required],
  });

  finishForm = this.fb.nonNullable.group({
    courseId: ['', Validators.required],
    montantGagne: [0, [Validators.required, Validators.min(0.01)]],
  });

  ngOnInit(): void {
    this.driverId = localStorage.getItem('trajet_driver_id') || '';
    if (this.driverId) {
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

  creerOffre(): void {
    if (this.offreForm.invalid) return;
    if (!this.driverId) { this.erreur.set('Driver ID requis.'); return; }

    const req = {
      driverId: this.driverId,
      villeDepart: this.offreForm.controls.villeDepart.value,
      villeDestination: this.offreForm.controls.villeDestination.value,
      prixAttendu: this.offreForm.controls.prixAttendu.value,
      dateExpiration: this.offreForm.controls.dateExpiration.value,
    };

    this.trajet.creerOffre(req).subscribe({
      next: () => {
        this.snack.open('Offre créée — 50 RC prélevés', undefined, { duration: 2500 });
        this.chargerOffres();
        this.verifierPeutVoir();
        this.offreForm.reset({ prixAttendu: 0 });
      },
      error: (e) => this.erreur.set(apiErrorMessage(e)),
    });
  }

  terminerRide(offre: OffreTrajet): void {
    const courseId = prompt(`ID de la course pour l'offre #${offre.id}:`);
    if (!courseId) return;

    const montantGagne = prompt(`Montant gagné (RC) pour l'offre #${offre.id}:`);
    if (!montantGagne) return;

    const req = {
      driverId: this.driverId,
      courseId: courseId.trim(),
      montantGagne: parseFloat(montantGagne),
    };

    this.trajet.terminerRide(req).subscribe({
      next: () => {
        this.snack.open('Ride terminé — commission (10%) prélevée', undefined, { duration: 2500 });
        this.chargerOffres();
        this.verifierPeutVoir();
      },
      error: (e) => this.erreur.set(apiErrorMessage(e)),
    });
  }

  supprimerOffre(id: number): void {
    this.dialog.open(ConfirmDialog, {
      data: { title: 'Supprimer l’offre', message: `Supprimer l’offre #${id} ?`, confirmLabel: 'Supprimer' }
    }).afterClosed().subscribe((ok) => {
      if (!ok) return;
      // Note: delete endpoint not implemented in backend yet
      this.snack.open('Suppression non disponible côté backend', undefined, { duration: 2500 });
    });
  }
}
