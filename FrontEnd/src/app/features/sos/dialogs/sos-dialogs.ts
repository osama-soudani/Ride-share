import { DecimalPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { apiErrorMessage } from '../../../core/utils/api-error';
import { SosService } from '../services/sos.service';
import {
  DemandeSOS, DemandeSOSRequest, InterventionRequest, MecanicienRequest,
  NiveauUrgence, NIVEAUX_URGENCE, SPECIALITES, StatutDemandeSOS, STATUTS_DEMANDE_SOS,
  StatutMecanicien, TypePanne, TYPES_PANNE,
} from '../models/sos.model';

const geo = (fb: FormBuilder) => fb.nonNullable.group({
  latitude: [36.8065, [Validators.required, Validators.min(-90), Validators.max(90)]],
  longitude: [10.1815, [Validators.required, Validators.min(-180), Validators.max(180)]],
});
export const toIso = (v: string) => (v ? new Date(v).toISOString() : new Date().toISOString());
export const toLocalInput = (iso?: string | null) => (iso ? new Date(iso).toISOString().slice(0, 16) : '');
export const splitPieces = (v: string) => v.split(',').map((s) => s.trim()).filter(Boolean);

/* ---------------- Demande SOS (create / edit) ---------------- */
@Component({
  selector: 'app-demande-sos-dialog',
  imports: [ReactiveFormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule],
  template: `
    <h2 mat-dialog-title>{{ data.mode === 'create' ? 'Nouvelle demande SOS' : 'Modifier la demande SOS' }}</h2>
    <form [formGroup]="form" (ngSubmit)="submit()">
      <mat-dialog-content class="form-grid" style="min-width: 460px">
        @if (data.mode === 'create') {
          <mat-form-field appearance="outline">
            <mat-label>ID chauffeur (max 24 car.)</mat-label>
            <input matInput formControlName="idChauffeur" />
            <mat-hint>Le backend attend une référence user-service (≤ 24 caractères), pas l’UUID Keycloak.</mat-hint>
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>ID course de référence (max 24 car.)</mat-label>
            <input matInput formControlName="idCourseRef" />
          </mat-form-field>
        }
        <div class="two-cols">
          <mat-form-field appearance="outline">
            <mat-label>Type de panne</mat-label>
            <mat-select formControlName="typePanne">
              @for (t of types; track t) { <mat-option [value]="t">{{ t }}</mat-option> }
            </mat-select>
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Niveau d’urgence</mat-label>
            <mat-select formControlName="niveauUrgence">
              @for (n of niveaux; track n) { <mat-option [value]="n">{{ n }}</mat-option> }
            </mat-select>
          </mat-form-field>
        </div>
        @if (data.mode === 'edit') {
          <div class="two-cols">
            <mat-form-field appearance="outline">
              <mat-label>Statut</mat-label>
              <mat-select formControlName="statut">
                @for (s of statuts; track s) { <mat-option [value]="s">{{ s }}</mat-option> }
              </mat-select>
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>ID mécanicien assigné (optionnel)</mat-label>
              <input matInput type="number" formControlName="idMecanicien" />
            </mat-form-field>
          </div>
        }
        <fieldset class="geo" formGroupName="position">
          <legend>Position</legend>
          <div class="two-cols">
            <mat-form-field appearance="outline"><mat-label>Latitude</mat-label><input matInput type="number" step="any" formControlName="latitude" /></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Longitude</mat-label><input matInput type="number" step="any" formControlName="longitude" /></mat-form-field>
          </div>
        </fieldset>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" (click)="ref.close()">Annuler</button>
        <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid">Enregistrer</button>
      </mat-dialog-actions>
    </form>
  `,
})
export class DemandeSosDialog {
  protected data = inject<{ mode: 'create' | 'edit'; initial?: DemandeSOS }>(MAT_DIALOG_DATA);
  protected ref = inject(MatDialogRef<DemandeSosDialog, any>);
  protected types = TYPES_PANNE;
  protected niveaux = NIVEAUX_URGENCE;
  protected statuts = STATUTS_DEMANDE_SOS;
  private fb = inject(FormBuilder);

  form = this.fb.nonNullable.group({
    idChauffeur: ['', [Validators.required, Validators.maxLength(24)]],
    idCourseRef: ['', [Validators.required, Validators.maxLength(24)]],
    typePanne: ['AUTRE' as TypePanne, Validators.required],
    niveauUrgence: ['MOYEN' as NiveauUrgence, Validators.required],
    statut: ['EN_ATTENTE' as StatutDemandeSOS],
    idMecanicien: [null as number | null],
    position: geo(this.fb),
  });

  constructor() {
    if (this.data.initial) {
      const d = this.data.initial;
      this.form.patchValue({ typePanne: d.typePanne, niveauUrgence: d.niveauUrgence, statut: d.statut, idMecanicien: d.idMecanicien ?? null, position: d.position });
    }
  }

  submit(): void {
    if (this.form.invalid) return;
    const v = this.form.getRawValue();
    this.ref.close(this.data.mode === 'create'
      ? ({ idChauffeur: v.idChauffeur, idCourseRef: v.idCourseRef, typePanne: v.typePanne, niveauUrgence: v.niveauUrgence, position: v.position } satisfies DemandeSOSRequest)
      : ({ typePanne: v.typePanne, niveauUrgence: v.niveauUrgence, position: v.position, statut: v.statut, idMecanicien: v.idMecanicien ?? null }));
  }
}

/* ---------------- Mécanicien (create / edit) ---------------- */
@Component({
  selector: 'app-mecanicien-dialog',
  imports: [ReactiveFormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatCheckboxModule],
  template: `
    <h2 mat-dialog-title>{{ data.mode === 'create' ? 'Nouveau mécanicien' : 'Modifier le mécanicien' }}</h2>
    <form [formGroup]="form" (ngSubmit)="submit()">
      <mat-dialog-content class="form-grid" style="min-width: 480px">
        <mat-form-field appearance="outline">
          <mat-label>ID compte auth (optionnel, max 24 car.)</mat-label>
          <input matInput formControlName="idCompte" />
        </mat-form-field>
        <div class="two-cols">
          <mat-form-field appearance="outline"><mat-label>Nom</mat-label><input matInput formControlName="nom" /></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Téléphone</mat-label><input matInput formControlName="telephone" /></mat-form-field>
        </div>
        <div>
          <p class="hint">Spécialités (au moins une)</p>
          @for (s of specialites; track s) {
            <mat-checkbox [checked]="selected().includes(s)" (change)="toggle(s, $event.checked)">{{ s }}</mat-checkbox>
          }
          @if (selected().length === 0) { <mat-error>Au moins une spécialité requise</mat-error> }
        </div>
        <fieldset class="geo" formGroupName="position">
          <legend>Position</legend>
          <div class="two-cols">
            <mat-form-field appearance="outline"><mat-label>Latitude</mat-label><input matInput type="number" step="any" formControlName="latitude" /></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Longitude</mat-label><input matInput type="number" step="any" formControlName="longitude" /></mat-form-field>
          </div>
        </fieldset>
        <div class="two-cols">
          <mat-form-field appearance="outline"><mat-label>Rayon d’intervention (km)</mat-label><input matInput type="number" step="any" formControlName="rayonInterventionKm" /></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Note moyenne (0–5, optionnel)</mat-label><input matInput type="number" step="0.1" formControlName="noteMoyenne" /></mat-form-field>
        </div>
        <div class="two-cols">
          <mat-form-field appearance="outline">
            <mat-label>Statut</mat-label>
            <mat-select formControlName="statut">
              <mat-option value="ACTIF">ACTIF</mat-option>
              <mat-option value="SUSPENDU">SUSPENDU</mat-option>
            </mat-select>
          </mat-form-field>
          <mat-checkbox formControlName="disponible" style="margin-top:12px">Disponible</mat-checkbox>
        </div>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" (click)="ref.close()">Annuler</button>
        <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid || selected().length === 0">Enregistrer</button>
      </mat-dialog-actions>
    </form>
  `,
})
export class MecanicienDialog {
  protected data = inject<{ mode: 'create' | 'edit'; initial?: any }>(MAT_DIALOG_DATA);
  protected ref = inject(MatDialogRef<MecanicienDialog, MecanicienRequest>);
  protected specialites = SPECIALITES;
  protected selected = signal<string[]>([]);
  private fb = inject(FormBuilder);

  form = this.fb.nonNullable.group({
    idCompte: [''],
    nom: ['', [Validators.required, Validators.maxLength(100)]],
    telephone: ['', [Validators.required, Validators.maxLength(20)]],
    rayonInterventionKm: [25, [Validators.required, Validators.min(0.1)]],
    disponible: [true],
    statut: ['ACTIF' as StatutMecanicien],
    noteMoyenne: [null as number | null],
    position: geo(this.fb),
  });

  constructor() {
    if (this.data.initial) {
      const m = this.data.initial;
      this.selected.set([...(m.specialites ?? [])]);
      this.form.patchValue({ idCompte: m.idCompte ?? '', nom: m.nom, telephone: m.telephone, rayonInterventionKm: m.rayonInterventionKm, disponible: m.disponible, statut: m.statut, noteMoyenne: m.noteMoyenne ?? null, position: m.position });
    }
  }

  toggle(s: string, checked: boolean): void {
    this.selected.update((cur) => (checked ? [...cur, s] : cur.filter((x) => x !== s)));
  }

  submit(): void {
    if (this.form.invalid || this.selected().length === 0) return;
    const v = this.form.getRawValue();
    this.ref.close({
      idCompte: v.idCompte || null,
      nom: v.nom, telephone: v.telephone,
      specialites: this.selected() as any,
      position: v.position,
      rayonInterventionKm: v.rayonInterventionKm,
      disponible: v.disponible, statut: v.statut,
      noteMoyenne: v.noteMoyenne ?? null,
    });
  }
}

/* ---------------- Intervention (create / edit) ---------------- */
@Component({
  selector: 'app-intervention-dialog',
  imports: [ReactiveFormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule],
  template: `
    <h2 mat-dialog-title>{{ data.mode === 'create' ? 'Nouvelle intervention' : 'Modifier l’intervention' }}</h2>
    <form [formGroup]="form" (ngSubmit)="submit()">
      <mat-dialog-content class="form-grid" style="min-width: 480px">
        <div class="two-cols">
          <mat-form-field appearance="outline"><mat-label>ID demande SOS</mat-label><input matInput type="number" formControlName="idDemande" /></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>ID mécanicien</mat-label><input matInput type="number" formControlName="idMecanicien" /></mat-form-field>
        </div>
        <mat-form-field appearance="outline"><mat-label>Diagnostic</mat-label><textarea matInput rows="3" formControlName="diagnostic"></textarea></mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Pièces remplacées (séparées par des virgules)</mat-label>
          <input matInput formControlName="pieces" />
        </mat-form-field>
        <div class="two-cols">
          <mat-form-field appearance="outline"><mat-label>Durée (minutes)</mat-label><input matInput type="number" formControlName="dureeMinutes" /></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Coût final (TND)</mat-label><input matInput type="number" step="0.01" formControlName="coutFinal" /></mat-form-field>
        </div>
        <div class="two-cols">
          <mat-form-field appearance="outline"><mat-label>Date début</mat-label><input matInput type="datetime-local" formControlName="dateDebut" /></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Date fin</mat-label><input matInput type="datetime-local" formControlName="dateFin" /></mat-form-field>
        </div>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" (click)="ref.close()">Annuler</button>
        <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid">Enregistrer</button>
      </mat-dialog-actions>
    </form>
  `,
})
export class InterventionDialog {
  protected data = inject<{ mode: 'create' | 'edit'; initial?: any }>(MAT_DIALOG_DATA);
  protected ref = inject(MatDialogRef<InterventionDialog, InterventionRequest>);
  private fb = inject(FormBuilder);
  form = this.fb.nonNullable.group({
    idDemande: [0, [Validators.required, Validators.min(1)]],
    idMecanicien: [0, [Validators.required, Validators.min(1)]],
    diagnostic: ['', [Validators.required, Validators.maxLength(2000)]],
    pieces: [''],
    dureeMinutes: [30, [Validators.required, Validators.min(1)]],
    coutFinal: [0, [Validators.required, Validators.min(0)]],
    dateDebut: ['', Validators.required],
    dateFin: ['', Validators.required],
  });
  constructor() {
    if (this.data.initial) {
      const i = this.data.initial;
      this.form.patchValue({ idDemande: i.idDemande, idMecanicien: i.idMecanicien, diagnostic: i.diagnostic, pieces: (i.piecesRemplacees ?? []).join(', '), dureeMinutes: i.dureeMinutes, coutFinal: i.coutFinal, dateDebut: toLocalInput(i.dateDebut), dateFin: toLocalInput(i.dateFin) });
    }
  }
  submit(): void {
    if (this.form.invalid) return;
    const v = this.form.getRawValue();
    this.ref.close({ idDemande: v.idDemande, idMecanicien: v.idMecanicien, diagnostic: v.diagnostic, piecesRemplacees: splitPieces(v.pieces ?? ''), dureeMinutes: v.dureeMinutes, coutFinal: v.coutFinal, dateDebut: toIso(v.dateDebut), dateFin: toIso(v.dateFin) });
  }
}

/* ---------------- Détail demande SOS : dispatch, ML, clôture ---------------- */
@Component({
  selector: 'app-demande-detail-dialog',
  imports: [DecimalPipe, ReactiveFormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule],
  template: `
    <h2 mat-dialog-title>Demande SOS #{{ d.id }} — <span class="badge" [class]="d.statut">{{ d.statut }}</span></h2>
    <mat-dialog-content>
      <p>
        Chauffeur <code>{{ d.idChauffeur }}</code> · Course <code>{{ d.idCourseRef }}</code> · {{ d.typePanne }} ·
        Urgence <span class="badge" [class]="d.niveauUrgence">{{ d.niveauUrgence }}</span><br />
        Position : {{ d.position.latitude }}, {{ d.position.longitude }}
        @if (d.idMecanicien) { · Mécanicien #{{ d.idMecanicien }} }
        @if (d.coutEstime) { · Coût estimé : {{ d.coutEstime }} TND }
        @if (d.dureeEstimeeMinutes) { · Durée estimée : {{ d.dureeEstimeeMinutes }} min }
      </p>
      @if (erreur()) { <mat-error>{{ erreur() }}</mat-error> }
      @if (estimation(); as est) {
        <p><strong>Estimation ML :</strong> {{ est.estimatedCost }} TND · {{ est.estimatedDuration }} min</p>
      }

      <h3>Mécaniciens proches</h3>
      <div class="actions-cell"><button mat-stroked-button (click)="chargerProches()">Charger les candidats</button></div>
      @for (c of candidats(); track c.idMecanicien) {
        <p style="display:flex; gap:8px; align-items:center">
          <span><strong>{{ c.nom }}</strong> — {{ c.distanceKm | number: '1.1-1' }} km · {{ c.telephone }} · {{ c.specialites.join(', ') }}</span>
          <button mat-flat-button color="primary" [disabled]="d.statut !== 'EN_ATTENTE'" (click)="assigner(c.idMecanicien)">Assigner</button>
        </p>
      } @empty {
        @if (prochesCharges()) { <p class="hint">Aucun candidat (actif, disponible, bonne spécialité, dans rayon).</p> }
      }

      <h3>Clôture</h3>
      @if (d.statut === 'ASSIGNEE') {
        <form [formGroup]="terminerForm" (ngSubmit)="terminer()" class="form-grid">
          <mat-form-field appearance="outline"><mat-label>Diagnostic</mat-label><textarea matInput rows="2" formControlName="diagnostic"></textarea></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Pièces remplacées (virgules)</mat-label><input matInput formControlName="pieces" /></mat-form-field>
          <div class="two-cols">
            <mat-form-field appearance="outline"><mat-label>Durée (min)</mat-label><input matInput type="number" formControlName="dureeMinutes" /></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Coût final (TND)</mat-label><input matInput type="number" step="0.01" formControlName="coutFinal" /></mat-form-field>
          </div>
          <div class="two-cols">
            <mat-form-field appearance="outline"><mat-label>Date début</mat-label><input matInput type="datetime-local" formControlName="dateDebut" /></mat-form-field>
            <mat-form-field appearance="outline"><mat-label>Date fin</mat-label><input matInput type="datetime-local" formControlName="dateFin" /></mat-form-field>
          </div>
          <button mat-flat-button color="primary" type="submit" [disabled]="terminerForm.invalid">Terminer l’intervention</button>
        </form>
      } @else {
        <p class="hint">« Terminer » n’est possible que pour une demande ASSIGNEE.</p>
      }
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-stroked-button (click)="estimer()">Estimer (ML)</button>
      @if (d.statut === 'EN_ATTENTE') {
        <button mat-stroked-button color="primary" (click)="assigner(null)">Assigner auto (plus proche)</button>
      }
      @if (['EN_ATTENTE', 'ASSIGNEE', 'EN_ROUTE'].includes(d.statut)) {
        <button mat-stroked-button color="warn" (click)="annuler()">Annuler la demande</button>
      }
      <button mat-button (click)="ref.close('refresh')">Fermer</button>
    </mat-dialog-actions>
  `,
})
export class DemandeDetailDialog {
  protected data = inject<{ demande: DemandeSOS }>(MAT_DIALOG_DATA);
  protected d = this.data.demande;
  protected ref = inject(MatDialogRef<DemandeDetailDialog, string>);
  private sos = inject(SosService);
  private fb = inject(FormBuilder);
  protected candidats = signal<any[]>([]);
  protected prochesCharges = signal(false);
  protected estimation = signal<any>(null);
  protected erreur = signal('');

  terminerForm = this.fb.nonNullable.group({
    diagnostic: ['', [Validators.required, Validators.maxLength(2000)]],
    pieces: [''],
    dureeMinutes: [30, [Validators.required, Validators.min(1)]],
    coutFinal: [0, [Validators.required, Validators.min(0)]],
    dateDebut: ['', Validators.required],
    dateFin: ['', Validators.required],
  });

  chargerProches(): void {
    this.sos.mecaniciensProches(this.d.id).subscribe({
      next: (cs) => { this.candidats.set(cs); this.prochesCharges.set(true); this.erreur.set(''); },
      error: (e) => this.erreur.set(apiErrorMessage(e)),
    });
  }

  assigner(idMecanicien: number | null): void {
    this.sos.assigner(this.d.id, idMecanicien).subscribe({
      next: (updated) => { this.d = updated; this.ref.close('refresh'); },
      error: (e) => this.erreur.set(apiErrorMessage(e)),
    });
  }

  estimer(): void {
    this.sos.estimer(this.d.id).subscribe({
      next: (est) => this.estimation.set(est),
      error: (e) => this.erreur.set(apiErrorMessage(e)),
    });
  }

  annuler(): void {
    this.sos.annuler(this.d.id).subscribe({
      next: () => this.ref.close('refresh'),
      error: (e) => this.erreur.set(apiErrorMessage(e)),
    });
  }

  terminer(): void {
    if (this.terminerForm.invalid) return;
    const v = this.terminerForm.getRawValue();
    this.sos.terminer(this.d.id, {
      diagnostic: v.diagnostic, piecesRemplacees: splitPieces(v.pieces), dureeMinutes: v.dureeMinutes,
      coutFinal: v.coutFinal, dateDebut: toIso(v.dateDebut), dateFin: toIso(v.dateFin),
    }).subscribe({
      next: () => this.ref.close('refresh'),
      error: (e) => this.erreur.set(apiErrorMessage(e)),
    });
  }
}
