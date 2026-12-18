import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { SIMPLE_ID_PATTERN } from '../models/payment.model';

@Component({
  templateUrl: './solde-dialog.html',
  styleUrl: './solde-dialog.css',
  selector: 'app-solde-dialog',
  imports: [ReactiveFormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule],
})
export class SoldeDialog {
  protected data = inject<{ mode: 'create' | 'edit'; initial?: { driverId: string; montant: number } }>(MAT_DIALOG_DATA);
  protected ref = inject(MatDialogRef<SoldeDialog, { driverId: string; montant: number }>);
  private fb = inject(FormBuilder);
  form = this.fb.nonNullable.group({
    driverId: ['', [Validators.required, Validators.pattern(SIMPLE_ID_PATTERN)]],
    montant: [0, [Validators.required, Validators.min(0)]],
  });
  constructor() { if (this.data.initial) this.form.patchValue(this.data.initial); }
  submit(): void { if (!this.form.invalid) this.ref.close(this.form.getRawValue()); }
}
