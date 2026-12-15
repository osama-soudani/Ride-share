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
  templateUrl: './evaluation-dialog.html',
  styleUrl: './evaluation-dialog.css',
  selector: 'app-evaluation-dialog',
  imports: [ReactiveFormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule],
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
