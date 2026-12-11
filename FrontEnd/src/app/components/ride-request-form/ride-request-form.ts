import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { RideRequestService } from '../../services/ride-request.service';

@Component({
  selector: 'app-ride-request-form',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <h2>{{ id ? 'Modifier la demande' : 'Nouvelle demande de course' }}</h2>

    @if (erreur()) {
      <p class="error">{{ erreur() }}</p>
    }

    <form [formGroup]="form" (ngSubmit)="valider()">
      <label>ID passager
        <input formControlName="idPassager" [readOnly]="!!id" />
      </label>

      <fieldset formGroupName="depart">
        <legend>Départ</legend>
        <label>Adresse <input formControlName="adresse" /></label>
        <label>Latitude <input type="number" step="any" formControlName="latitude" /></label>
        <label>Longitude <input type="number" step="any" formControlName="longitude" /></label>
      </fieldset>

      <fieldset formGroupName="destination">
        <legend>Destination</legend>
        <label>Adresse <input formControlName="adresse" /></label>
        <label>Latitude <input type="number" step="any" formControlName="latitude" /></label>
        <label>Longitude <input type="number" step="any" formControlName="longitude" /></label>
      </fieldset>

      <label>Prix proposé (TND)
        <input type="number" step="0.1" formControlName="prixPropose" />
      </label>

      <div class="actions">
        <button class="btn primary" type="submit" [disabled]="form.invalid">
          {{ id ? 'Enregistrer' : 'Créer' }}
        </button>
        <a routerLink="/" class="btn">Retour</a>
      </div>
    </form>
  `,
})
export class RideRequestForm implements OnInit {
  private fb = inject(FormBuilder);
  private service = inject(RideRequestService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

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

  ngOnInit() {
    if (this.id) {
      this.service.trouver(this.id).subscribe({
        next: (d) => this.form.patchValue(d),
        error: (e) => this.erreur.set(e?.error?.message ?? 'Demande introuvable'),
      });
    }
  }

  valider() {
    if (this.form.invalid) return;
    const payload = this.form.getRawValue();
    const call = this.id ? this.service.modifier(this.id, payload) : this.service.creer(payload);
    call.subscribe({
      next: () => this.router.navigate(['/']),
      error: (e) => {
        const details = e?.error?.errors ? ' ' + Object.values(e.error.errors).join(', ') : '';
        this.erreur.set((e?.error?.message ?? 'Erreur') + details);
      },
    });
  }
}
