import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { SIMPLE_ID_PATTERN } from '../../models/payment.model';

@Component({
  selector: 'app-create-ride-fee-dialog',
  templateUrl: './create-ride-fee-dialog.html',
  styleUrl: './create-ride-fee-dialog.css',
  imports: [ReactiveFormsModule, MatDialogModule, MatButtonModule, MatFormFieldModule, MatInputModule],
})
export class CreateRideFeeDialog {
  protected data = inject<{ driverId?: string }>(MAT_DIALOG_DATA, { optional: true }) ?? {};
  protected ref = inject(MatDialogRef<CreateRideFeeDialog, { driverId: string; rideId: string }>);
  private fb = inject(FormBuilder);

  form = this.fb.nonNullable.group({
    driverId: [this.data.driverId ?? '', [Validators.required, Validators.pattern(SIMPLE_ID_PATTERN)]],
    rideId: ['', [Validators.required, Validators.pattern(SIMPLE_ID_PATTERN)]],
  });

  submit(): void {
    if (!this.form.invalid) this.ref.close(this.form.getRawValue());
  }
}
