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
  templateUrl: './signalement-dialog.html',
  styleUrl: './signalement-dialog.css',
  selector: 'app-signalement-dialog',
  imports: [ReactiveFormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule],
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
