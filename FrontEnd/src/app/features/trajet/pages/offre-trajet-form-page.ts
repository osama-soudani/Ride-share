import { Component, inject, OnInit, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { apiErrorMessage } from '../../../core/utils/api-error';
import { LocationAutocomplete } from '../components/location-autocomplete/location-autocomplete';
import { LocationSuggestion } from '../models/location-suggestion';
import { LocationScope } from '../models/location-boundary';
import {
  GeoPoint,
  OffreTrajet,
  OffreTrajetRequest,
  PreferenceGenre,
} from '../models/offre-trajet.model';
import { OffreTrajetService } from '../services/offre-trajet.service';

function futureDateTime(control: AbstractControl): ValidationErrors | null {
  return control.value && new Date(control.value).getTime() > Date.now() ? null : { future: true };
}

function toLocalDateTime(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

@Component({
  templateUrl: './offre-trajet-form-page.html',
  styleUrl: './offre-trajet-form-page.css',
  selector: 'app-offre-trajet-form-page',
  imports: [
    ReactiveFormsModule, RouterLink, MatCardModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatCheckboxModule, MatRadioModule, MatSelectModule, LocationAutocomplete,
  ],
})
export class OffreTrajetFormPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(OffreTrajetService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly snack = inject(MatSnackBar);

  protected readonly id = Number(this.route.snapshot.paramMap.get('id')) || null;
  protected readonly erreur = signal('');
  protected readonly chargement = signal(false);
  protected readonly enregistrement = signal(false);
  protected readonly offreExistante = signal<OffreTrajet | null>(null);
  protected readonly locationScope: LocationScope = 'GREATER_TUNIS';
  protected readonly origineLocation = signal<LocationSuggestion | null>(null);
  protected readonly destinationLocation = signal<LocationSuggestion | null>(null);
  protected readonly minDateTime = toLocalDateTime(new Date(Date.now() + 60_000));
  protected readonly genres: { value: PreferenceGenre; label: string }[] = [
    { value: 'TOUS', label: 'Tous' },
    { value: 'HOMMES_UNIQUEMENT', label: 'Hommes uniquement' },
    { value: 'FEMMES_UNIQUEMENT', label: 'Femmes uniquement' },
  ];

  protected readonly form = this.fb.nonNullable.group({
    origineVille: ['', Validators.required],
    origineAdresse: [''],
    destinationVille: ['', Validators.required],
    destinationAdresse: [''],
    horaireDepart: ['', [Validators.required, futureDateTime]],
    placesDisponibles: [1, [Validators.required, Validators.min(1), Validators.max(8)]],
    prixParPlace: [1, [Validators.required, Validators.min(0.01), Validators.max(1000)]],
    climatisation: [false],
    fumeurAutorise: [false],
    animauxAutorises: [false],
    preferenceGenre: ['TOUS' as PreferenceGenre, Validators.required],
    description: ['', Validators.maxLength(500)],
  });

  ngOnInit(): void {
    if (this.id) {
      this.chargement.set(true);
      this.service.offreDuChauffeur(this.id).subscribe({
        next: (offre) => {
          this.offreExistante.set(offre);
          this.origineLocation.set(this.existingLocation(offre.origine));
          this.destinationLocation.set(this.existingLocation(offre.destination));
          this.form.patchValue({
            origineVille: offre.origine.adresse ?? offre.origine.ville,
            origineAdresse: offre.origine.adresse ?? '',
            destinationVille: offre.destination.adresse ?? offre.destination.ville,
            destinationAdresse: offre.destination.adresse ?? '',
            horaireDepart: offre.horaireDepart.slice(0, 16),
            placesDisponibles: offre.placesDisponibles,
            prixParPlace: offre.prixParPlace,
            climatisation: offre.preferences.climatisation,
            fumeurAutorise: offre.preferences.fumeurAutorise,
            animauxAutorises: offre.preferences.animauxAutorises,
            preferenceGenre: offre.preferences.preferenceGenre,
            description: offre.description ?? '',
          });
          this.chargement.set(false);
        },
        error: (error) => {
          this.erreur.set(apiErrorMessage(error));
          this.chargement.set(false);
        },
      });
    }
  }

  protected enregistrer(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.erreur.set('Vérifiez les champs obligatoires avant de continuer.');
      return;
    }

    this.erreur.set('');
    this.enregistrement.set(true);
    const values = this.form.getRawValue();
    const existing = this.offreExistante();
    const origine = this.origineLocation();
    const destination = this.destinationLocation();
    if (
      !origine
      || origine.latitude === null
      || origine.longitude === null
      || !destination
      || destination.latitude === null
      || destination.longitude === null
    ) {
      this.form.controls.origineVille.setErrors({ locationRequired: true });
      this.form.controls.destinationVille.setErrors({ locationRequired: true });
      this.form.markAllAsTouched();
      this.erreur.set('Sélectionnez une adresse suggérée pour le départ et la destination.');
      this.enregistrement.set(false);
      return;
    }

    const request: OffreTrajetRequest = {
      idVehicule: existing?.idVehicule ?? null,
      origine: {
        latitude: origine.latitude,
        longitude: origine.longitude,
        adresse: values.origineAdresse.trim() || origine.fullLabel,
        ville: origine.city ?? values.origineVille.trim(),
        delegation: origine.district ?? existing?.origine.delegation ?? null,
      },
      destination: {
        latitude: destination.latitude,
        longitude: destination.longitude,
        adresse: values.destinationAdresse.trim() || destination.fullLabel,
        ville: destination.city ?? values.destinationVille.trim(),
        delegation: destination.district ?? existing?.destination.delegation ?? null,
      },
      pointRencontre: existing?.pointRencontre ?? null,
      horaireDepart: values.horaireDepart,
      placesDisponibles: values.placesDisponibles,
      prixParPlace: values.prixParPlace,
      preferences: {
        climatisation: values.climatisation,
        fumeurAutorise: values.fumeurAutorise,
        animauxAutorises: values.animauxAutorises,
        preferenceGenre: values.preferenceGenre,
      },
      description: values.description.trim() || null,
    };

    const action = this.id
      ? this.service.modifier(this.id, request)
      : this.service.creer(request);
    action.subscribe({
      next: () => {
        this.enregistrement.set(false);
        this.snack.open(this.id ? 'Offre modifiée' : 'Offre créée', undefined, { duration: 2500 });
        void this.router.navigate(['/trajets']);
      },
      error: (error) => {
        const message = apiErrorMessage(error);
        this.erreur.set(message);
        this.enregistrement.set(false);
        this.snack.open(`Échec de l’enregistrement : ${message}`, undefined, { duration: 6000 });
      },
    });
  }

  protected onOriginLocationSelected(location: LocationSuggestion | null): void {
    this.origineLocation.set(location);
    this.updateLocationControl(this.form.controls.origineVille, location);
  }

  protected onDestinationLocationSelected(location: LocationSuggestion | null): void {
    this.destinationLocation.set(location);
    this.updateLocationControl(this.form.controls.destinationVille, location);
  }

  private updateLocationControl(
    control: typeof this.form.controls.origineVille,
    location: LocationSuggestion | null,
  ): void {
    if (location) {
      control.updateValueAndValidity();
    } else {
      control.setErrors({ locationRequired: true });
    }
  }

  private existingLocation(point: GeoPoint): LocationSuggestion {
    const label = point.adresse ?? point.ville;
    const detail = [point.delegation, point.ville].filter(
      (part, index, parts): part is string =>
        !!part && parts.indexOf(part) === index,
    ).join(', ');
    return {
      label,
      fullLabel: label,
      detail,
      name: label,
      latitude: point.latitude,
      longitude: point.longitude,
      city: point.ville,
      district: point.delegation,
      postcode: null,
      state: 'Gouvernorat Tunis',
      country: 'Tunisie',
    };
  }
}
