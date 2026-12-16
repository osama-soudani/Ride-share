import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { splitPieces, toIso, toLocalInput } from './sos-form-utils';
import { InterventionRequest } from '../models/sos.model';

/* ---------------- Intervention (create / edit) ---------------- */
@Component({
  templateUrl: './intervention-dialog.html',
  styleUrl: './intervention-dialog.css',
  selector: 'app-intervention-dialog',
  imports: [ReactiveFormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule],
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
