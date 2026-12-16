import { FormBuilder, Validators } from '@angular/forms';

/** GeoPoint form group (latitude/longitude) used by the SOS dialogs. */
export const geo = (fb: FormBuilder) =>
  fb.nonNullable.group({
    latitude: [36.8065, [Validators.required, Validators.min(-90), Validators.max(90)]],
    longitude: [10.1815, [Validators.required, Validators.min(-180), Validators.max(180)]],
  });

/** `datetime-local` input value -> ISO string for the backend. */
export const toIso = (v: string) => (v ? new Date(v).toISOString() : new Date().toISOString());

/** ISO string -> `datetime-local` input value. */
export const toLocalInput = (iso?: string | null) => (iso ? new Date(iso).toISOString().slice(0, 16) : '');

/** "a, b , c" -> ["a", "b", "c"] for piecesRemplacees fields. */
export const splitPieces = (v: string) => v.split(',').map((s) => s.trim()).filter(Boolean);
