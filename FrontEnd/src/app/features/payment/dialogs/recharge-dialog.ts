import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { SIMPLE_ID_PATTERN } from '../models/payment.model';

@Component({
  templateUrl: './recharge-dialog.html',
  styleUrl: './recharge-dialog.css',
  selector: 'app-recharge-dialog',
  imports: [ReactiveFormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule],
})
export class RechargeDialog {
  protected data = inject<{ driverId?: string }>(MAT_DIALOG_DATA, { optional: true }) ?? {};
  protected ref = inject(MatDialogRef<RechargeDialog, { driverId: string; montant: number }>);
  private fb = inject(FormBuilder);
  form = this.fb.nonNullable.group({
    driverId: [this.data.driverId ?? '', [Validators.required, Validators.pattern(SIMPLE_ID_PATTERN)]],
    montant: [0, [Validators.required, Validators.min(0.01)]],
  });
  submit(): void { if (!this.form.invalid) this.ref.close(this.form.getRawValue()); }
}
