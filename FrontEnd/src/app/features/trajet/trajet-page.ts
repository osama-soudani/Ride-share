import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router } from '@angular/router';
import { apiErrorMessage } from '../../core/utils/api-error';
import { ConfirmDialog } from '../../shared/confirm-dialog/confirm-dialog';
import { OffreTrajet, OffreTrajetRequest, StatutOffre } from './models/offre-trajet.model';
import { OffreTrajetService } from './services/offre-trajet.service';
import { BookSeatDialog } from './dialogs/book-seat-dialog';

@Component({
  templateUrl: './trajet-page.html',
  styleUrl: './trajet-page.css',
  selector: 'app-trajet-page',
  imports: [
    DatePipe, DecimalPipe, ReactiveFormsModule,
    MatCardModule, MatButtonModule, MatIconModule, MatTableModule,
    MatFormFieldModule, MatInputModule, MatSelectModule, MatCheckboxModule,
    MatProgressSpinnerModule, MatDialogModule, MatTooltipModule,
  ],
})
export class TrajetPage implements OnInit {
  private service = inject(OffreTrajetService);
  private dialog  = inject(MatDialog);
  private snack   = inject(MatSnackBar);
  private fb      = inject(FormBuilder);
  private router  = inject(Router);

  offres   = signal<OffreTrajet[]>([]);
  loading  = signal(false);
  creating = signal(false);
  showForm = signal(false);
  error    = signal('');

  columns = ['trajet', 'horaire', 'places', 'prix', 'statut', 'actions'];

  createForm = this.fb.nonNullable.group({
    idChauffeur:          ['', Validators.required],
    origineAdresse:       [''],
    origineVille:         ['', Validators.required],
    origineLatitude:      [36.8, Validators.required],
    origineLongitude:     [10.1, Validators.required],
    destAdresse:          [''],
    destVille:            ['', Validators.required],
    destLatitude:         [35.8, Validators.required],
    destLongitude:        [10.6, Validators.required],
    horaireDepart:        ['', Validators.required],
    placesDisponibles:    [2, [Validators.required, Validators.min(1), Validators.max(8)]],
    prixParPlace:         [15.0, [Validators.required, Validators.min(0.01)]],
    reservationInstantanee: [false],
    description:          [''],
  });

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading.set(true);
    this.error.set('');
    this.service.lister().subscribe({
      next: (data) => { this.offres.set(data); this.loading.set(false); },
      error: (e)   => { this.error.set(apiErrorMessage(e)); this.loading.set(false); },
    });
  }

  toggleForm(): void { this.showForm.set(!this.showForm()); }

  submit(): void {
    if (this.createForm.invalid) return;
    this.creating.set(true);
    const v = this.createForm.getRawValue();

    // Convert datetime-local string to ISO LocalDateTime (remove seconds if needed)
    const horaire = v.horaireDepart.length === 16
      ? v.horaireDepart + ':00'
      : v.horaireDepart;

    const req: OffreTrajetRequest = {
      idChauffeur: v.idChauffeur,
      origine: {
        latitude: v.origineLatitude,
        longitude: v.origineLongitude,
        adresse: v.origineAdresse || undefined,
        ville: v.origineVille,
      },
      destination: {
        latitude: v.destLatitude,
        longitude: v.destLongitude,
        adresse: v.destAdresse || undefined,
        ville: v.destVille,
      },
      horaireDepart: horaire,
      placesDisponibles: v.placesDisponibles,
      prixParPlace: v.prixParPlace,
      reservationInstantanee: v.reservationInstantanee,
      preferences: {
        climatisation: false,
        fumeurAutorise: false,
        animauxAutorises: false,
        preferenceGenre: 'TOUS',
      },
      description: v.description || undefined,
    };

    this.service.creer(req).subscribe({
      next: () => {
        this.snack.open('✅ Offre créée !', undefined, { duration: 3000 });
        this.creating.set(false);
        this.showForm.set(false);
        this.createForm.reset({
          origineLatitude: 36.8, origineLongitude: 10.1,
          destLatitude: 35.8, destLongitude: 10.6,
          placesDisponibles: 2, prixParPlace: 15.0,
        });
        this.load();
      },
      error: (e) => { this.error.set(apiErrorMessage(e)); this.creating.set(false); },
    });
  }

  reserver(offre: OffreTrajet): void {
    this.dialog.open(BookSeatDialog, {
      data: { offre },
      width: '400px',
    }).afterClosed().subscribe((result) => {
      if (!result) return;
      this.service.reserverPlaces(offre.id, {
        nombre: result.nombre,
        passengerId: result.passengerId,
      }).subscribe({
        next: () => {
          this.snack.open(
            `🚗 Place réservée ! Conversation créée automatiquement dans Messages.`,
            'Voir',
            { duration: 5000 }
          ).onAction().subscribe(() => this.router.navigate(['/chat']));
          this.load();
        },
        error: (e) => this.snack.open(apiErrorMessage(e), 'OK', { duration: 4000 }),
      });
    });
  }

  supprimer(offre: OffreTrajet): void {
    this.dialog.open(ConfirmDialog, {
      data: { title: 'Supprimer l\'offre', message: `Supprimer l'offre #${offre.id} ?`, confirmLabel: 'Supprimer' },
    }).afterClosed().subscribe((ok) => {
      if (!ok) return;
      this.service.supprimer(offre.id).subscribe({
        next: () => { this.snack.open('Offre supprimée', undefined, { duration: 2500 }); this.load(); },
        error: (e) => this.snack.open(apiErrorMessage(e), 'OK', { duration: 4000 }),
      });
    });
  }

  statutClass(s: StatutOffre): string { return s; }
}
