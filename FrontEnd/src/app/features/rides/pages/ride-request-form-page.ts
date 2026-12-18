import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { apiErrorMessage } from '../../../core/utils/api-error';
import { RideRequestService } from '../services/ride-request.service';

@Component({
  templateUrl: './ride-request-form-page.html',
  styleUrl: './ride-request-form-page.css',
  selector: 'app-ride-request-form-page',
  imports: [ReactiveFormsModule, RouterLink, MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule],
})
export class RideRequestFormPage implements OnInit {
  private fb = inject(FormBuilder);
  private service = inject(RideRequestService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private snack = inject(MatSnackBar);

  id: string | null = this.route.snapshot.paramMap.get('id');
  erreur = signal('');

  form = this.fb.nonNullable.group({
    idPassager: ['', Validators.required],
    departAdresse: [''],
    departLatitude: this.fb.nonNullable.control(0, [Validators.required, Validators.min(-90), Validators.max(90)]),
    departLongitude: this.fb.nonNullable.control(0, [Validators.required, Validators.min(-180), Validators.max(180)]),
    destinationAdresse: [''],
    destinationLatitude: this.fb.nonNullable.control(0, [Validators.required, Validators.min(-90), Validators.max(90)]),
    destinationLongitude: this.fb.nonNullable.control(0, [Validators.required, Validators.min(-180), Validators.max(180)]),
  });

  ngOnInit(): void {
    if (this.id) {
      this.service.trouver(this.id).subscribe({
        next: (d) => this.form.patchValue(d),
        error: (e) => this.erreur.set(apiErrorMessage(e)),
      });
    }
  }

  valider(): void {
    if (this.form.invalid) return;
    const payload = this.form.getRawValue();
    const call = this.id ? this.service.modifier(this.id, payload) : this.service.creer(payload);
    call.subscribe({
      next: () => { this.snack.open('Demande enregistrée', undefined, { duration: 2500 }); void this.router.navigate(['/courses']); },
      error: (e) => this.erreur.set(apiErrorMessage(e)),
    });
  }
}
