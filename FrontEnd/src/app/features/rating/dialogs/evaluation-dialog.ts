import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { EvaluationRequest, OBJECT_ID } from '../models/rating.model';

export interface EvaluationDialogData {
  mode: 'create' | 'edit';
  initial?: Partial<EvaluationRequest>;
}

@Component({
  selector: 'app-evaluation-dialog',
  imports: [ReactiveFormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule],
  template: `
    <h2 mat-dialog-title>{{ data.mode === 'create' ? 'Nouvelle évaluation' : 'Modifier l’évaluation' }}</h2>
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
          <mat-form-field appearance="outline">
            <mat-label>ID course (ObjectId 24 hex)</mat-label>
            <input matInput formControlName="idCourseRef" />
            @if (form.controls.idCourseRef.hasError('pattern')) { <mat-error>ObjectId invalide (24 caractères hex)</mat-error> }
          </mat-form-field>
        }
        <mat-form-field appearance="outline">
          <mat-label>Note</mat-label>
          <mat-select formControlName="note">
            @for (n of [1,2,3,4,5]; track n) { <mat-option [value]="n">{{ n }} / 5</mat-option> }
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Commentaire</mat-label>
          <textarea matInput formControlName="commentaire" rows="3" maxlength="500"></textarea>
        </mat-form-field>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" (click)="ref.close()">Annuler</button>
        <button mat-flat-button color="primary" type="submit" [disabled]="form.invalid">Enregistrer</button>
      </mat-dialog-actions>
    </form>
  `,
})
export class EvaluationDialog {
  protected data = inject<EvaluationDialogData>(MAT_DIALOG_DATA);
  protected ref = inject(MatDialogRef<EvaluationDialog, EvaluationRequest | { note: number; commentaire?: string }>);
  private fb = inject(FormBuilder);

  form = this.fb.nonNullable.group({
    idAuteur: ['', this.data.mode === 'create' ? [Validators.required, Validators.pattern(OBJECT_ID)] : []],
    idCible: ['', this.data.mode === 'create' ? [Validators.required, Validators.pattern(OBJECT_ID)] : []],
    idCourseRef: ['', this.data.mode === 'create' ? [Validators.required, Validators.pattern(OBJECT_ID)] : []],
    note: [5, [Validators.required, Validators.min(1), Validators.max(5)]],
    commentaire: [''],
  });

  constructor() {
    if (this.data.initial) this.form.patchValue(this.data.initial as any);
  }

  submit(): void {
    if (this.form.invalid) return;
    this.ref.close(this.data.mode === 'create' ? this.form.getRawValue() : { note: this.form.controls.note.value, commentaire: this.form.controls.commentaire.value || undefined });
  }
}
