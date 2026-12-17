import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { AuthService } from '../../../core/auth/auth.service';
import { geo } from './sos-form-utils';
import {
  DemandeSOS, DemandeSOSRequest, NiveauUrgence, NIVEAUX_URGENCE,
  StatutDemandeSOS, STATUTS_DEMANDE_SOS, TypePanne, TYPES_PANNE,
} from '../models/sos.model';

/* ---------------- Demande SOS (create / edit) ---------------- */
@Component({
  templateUrl: './demande-sos-dialog.html',
  styleUrl: './demande-sos-dialog.css',
  selector: 'app-demande-sos-dialog',
  imports: [ReactiveFormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule],
})
export class DemandeSosDialog {
  protected data = inject<{ mode: 'create' | 'edit'; initial?: DemandeSOS }>(MAT_DIALOG_DATA);
  protected ref = inject(MatDialogRef<DemandeSosDialog, any>);
  protected types = TYPES_PANNE;
  protected niveaux = NIVEAUX_URGENCE;
  protected statuts = STATUTS_DEMANDE_SOS;
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  /** Keycloak id (JWT sub) of the logged-in user; empty in dev mode. */
  protected currentUserId = this.auth.userId();

  form = this.fb.nonNullable.group({
    idChauffeur: [this.currentUserId, [Validators.required, Validators.maxLength(36)]],
    idCourseRef: ['', [Validators.required, Validators.maxLength(36)]],
    typePanne: ['AUTRE' as TypePanne, Validators.required],
    niveauUrgence: ['MOYEN' as NiveauUrgence, Validators.required],
    statut: ['EN_ATTENTE' as StatutDemandeSOS],
    idMecanicien: [null as number | null],
    position: geo(this.fb),
  });

  constructor() {
    if (this.data.mode === 'edit') {
      // Driver id and course reference are hidden and not sent when editing:
      // they must not block the form.
      for (const name of ['idChauffeur', 'idCourseRef'] as const) {
        this.form.controls[name].clearValidators();
        this.form.controls[name].updateValueAndValidity();
      }
    }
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
