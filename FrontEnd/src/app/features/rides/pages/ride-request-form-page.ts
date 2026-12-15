import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { apiErrorMessage } from '../../../core/utils/api-error';
import { RideRequestService } from '../services/ride-request.service';

@Component({
  selector: 'app-ride-request-form-page',
  imports: [ReactiveFormsModule, RouterLink, MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <div class="page">
      <div class="page-header"><h1>{{ id ? 'Modifier la demande' : 'Nouvelle demande de course' }}</h1></div>
      @if (erreur()) { <mat-error class="error-banner">{{ erreur() }}</mat-error> }
      <mat-card appearance="outlined" style="max-width:640px">
        <mat-card-content>
          <form [formGroup]="form" (ngSubmit)="valider()" class="form-grid">
            <mat-form-field appearance="outline">
              <mat-label>ID passager</mat-label>
              <input matInput formControlName="idPassager" [readOnly]="!!id" />
              <mat-hint>Référence user-service (ObjectId Mongo si disponible)</mat-hint>
              @if (form.controls.idPassager.hasError('required')) { <mat-error>Requis</mat-error> }
            </mat-form-field>

            <fieldset class="geo" formGroupName="depart">
              <legend>Départ</legend>
              <mat-form-field appearance="outline"><mat-label>Adresse</mat-label><input matInput formControlName="adresse" /></mat-form-field>
              <div class="two-cols">
                <mat-form-field appearance="outline"><mat-label>Latitude</mat-label><input matInput type="number" step="any" formControlName="latitude" /></mat-form-field>
                <mat-form-field appearance="outline"><mat-label>Longitude</mat-label><input matInput type="number" step="any" formControlName="longitude" /></mat-form-field>
              </div>
            </fieldset>

            <fieldset class="geo" formGroupName="destination">
              <legend>Destination</legend>
              <mat-form-field appearance="outline"><mat-label>Adresse</mat-label><input matInput formControlName="adresse" /></mat-form-field>
              <div class="two-cols">
                <mat-form-field appearance="outline"><mat-label>Latitude</mat-label><input matInput type="number" step="any" formControlName="latitude" /></mat-form-field>
                <mat-form-field appearance="outline"><mat-label>Longitude</mat-label><input matInput type="number" step="any" formControlName="longitude" /></mat-form-field>
              </div>
            </fieldset>

            <mat-form-field appearance="outline">
              <mat-label>Prix proposé (TND)</mat-label>
              <input matInput type="number" step="0.1" formControlName="prixPropose" />
              @if (form.controls.prixPropose.hasError('min')) { <mat-error>Le prix doit être &gt; 0</mat-error> }
            </mat-form-field>

            <div class="actions-cell">
              <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid">{{ id ? 'Enregistrer' : 'Créer' }}</button>
              <a mat-stroked-button routerLink="/courses">Retour</a>
            </div>
          </form>
        </mat-card-content>
      </mat-card>
    </div>
  `,
})
export class RideRequestFormPage implements OnInit {
  private fb = inject(FormBuilder);
  private service = inject(RideRequestService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private snack = inject(MatSnackBar);

  id: string | null = this.route.snapshot.paramMap.get('id');
  erreur = signal('');

  private geoGroup() {
    return this.fb.nonNullable.group({
      adresse: [''],
      latitude: [0, [Validators.required, Validators.min(-90), Validators.max(90)]],
      longitude: [0, [Validators.required, Validators.min(-180), Validators.max(180)]],
    });
  }

  form = this.fb.nonNullable.group({
    idPassager: ['', Validators.required],
    depart: this.geoGroup(),
    destination: this.geoGroup(),
    prixPropose: [0, [Validators.required, Validators.min(0.01)]],
  });

  ngOnInit(): void {
    if (this.id) {
      this.service.trouver(this.id).subscribe({
        next: (d) => this.form.patchValue(d),
        error: (e) => this.erreur.set(apiErrorMessage(e)),
      });
    }
  }

  valider(): void {
    if (this.form.invalid) return;
    const payload = this.form.getRawValue();
    const call = this.id ? this.service.modifier(this.id, payload) : this.service.creer(payload);
    call.subscribe({
      next: () => { this.snack.open('Demande enregistrée', undefined, { duration: 2500 }); void this.router.navigate(['/courses']); },
      error: (e) => this.erreur.set(apiErrorMessage(e)),
    });
  }
}
