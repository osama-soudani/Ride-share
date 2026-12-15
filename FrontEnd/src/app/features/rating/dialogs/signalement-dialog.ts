import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { OBJECT_ID, SignalementRequest } from '../models/rating.model';

export interface SignalementDialogData {
  mode: 'create' | 'edit';
  initial?: Partial<SignalementRequest>;
}

@Component({
  selector: 'app-signalement-dialog',
  imports: [ReactiveFormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule],
  template: `
    <h2 mat-dialog-title>{{ data.mode === 'create' ? 'Nouveau signalement' : 'Modifier le signalement' }}</h2>
    <form [formGroup]="form" (ngSubmit)="submit()">
      <mat-dialog-content class="form-grid" style="min-width: 420px">
        @if (data.mode === 'create') {
          <mat-form-field appearance="outline">
            <mat-label>ID auteur (ObjectId 24 hex)</mat-label>
            <input matInput formControlName="idAuteur" />
            @if (form.controls.idAuteur.hasError('pattern')) { <mat-error>ObjectId invalide (24 caractères hex)</mat-error> }
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>ID cible (ObjectId 24 hex)</mat-label>
            <input matInput formControlName="idCible" />
            @if (form.controls.idCible.hasError('pattern')) { <mat-error>ObjectId invalide (24 caractères hex)</mat-error> }
          </mat-form-field>
        }
        <mat-form-field appearance="outline">
          <mat-label>Motif (5 à 1000 caractères)</mat-label>
          <textarea matInput formControlName="motif" rows="4"></textarea>
          @if (form.controls.motif.hasError('minlength')) { <mat-error>Motif trop court (min 5)</mat-error> }
        </mat-form-field>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" (click)="ref.close()">Annuler</button>
        <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid">Enregistrer</button>
      </mat-dialog-actions>
    </form>
  `,
})
export class SignalementDialog {
  protected data = inject<SignalementDialogData>(MAT_DIALOG_DATA);
  protected ref = inject(MatDialogRef<SignalementDialog, SignalementRequest | { motif: string }>);
  private fb = inject(FormBuilder);

  form = this.fb.nonNullable.group({
    idAuteur: ['', this.data.mode === 'create' ? [Validators.required, Validators.pattern(OBJECT_ID)] : []],
    idCible: ['', this.data.mode === 'create' ? [Validators.required, Validators.pattern(OBJECT_ID)] : []],
    motif: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(1000)]],
  });

  constructor() {
    if (this.data.initial) this.form.patchValue(this.data.initial as any);
  }

  submit(): void {
    if (this.form.invalid) return;
    this.ref.close(this.data.mode === 'create' ? this.form.getRawValue() : { motif: this.form.controls.motif.value });
  }
}
