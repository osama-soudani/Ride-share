import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { geo } from './sos-form-utils';
import { MecanicienRequest, SPECIALITES, StatutMecanicien } from '../models/sos.model';

/* ---------------- Mécanicien (create / edit) ---------------- */
@Component({
  templateUrl: './mecanicien-dialog.html',
  styleUrl: './mecanicien-dialog.css',
  selector: 'app-mecanicien-dialog',
  imports: [ReactiveFormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatCheckboxModule],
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
