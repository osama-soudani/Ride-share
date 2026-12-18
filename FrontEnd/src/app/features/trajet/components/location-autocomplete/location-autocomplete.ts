import {
  Component,
  DestroyRef,
  ElementRef,
  EventEmitter,
  forwardRef,
  HostListener,
  inject,
  Input,
  OnInit,
  Output,
  signal,
  ViewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  ControlValueAccessor,
  FormControl,
  NG_VALUE_ACCESSOR,
  ReactiveFormsModule,
} from '@angular/forms';
import {
  MatAutocompleteModule,
  MatAutocompleteSelectedEvent,
  MatAutocompleteTrigger,
} from '@angular/material/autocomplete';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  of,
  switchMap,
  tap,
} from 'rxjs';
import { LocationSuggestion } from '../../models/location-suggestion';
import { LocationScope } from '../../models/location-boundary';
import { PhotonLocationService } from '../../services/photon-location.service';

@Component({
  selector: 'app-location-autocomplete',
  templateUrl: './location-autocomplete.html',
  styleUrl: './location-autocomplete.css',
  imports: [
    ReactiveFormsModule,
    MatAutocompleteModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
  ],
  providers: [{
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => LocationAutocomplete),
    multi: true,
  }],
})
export class LocationAutocomplete implements ControlValueAccessor, OnInit {
  @Input({ required: true }) label = '';
  @Input() placeholder = 'Rechercher une adresse…';
  @Input() required = false;
  @Input() scope: LocationScope = 'GREATER_TUNIS';
  @Output() locationSelected = new EventEmitter<LocationSuggestion | null>();

  @ViewChild(MatAutocompleteTrigger) private autocompleteTrigger?: MatAutocompleteTrigger;

  private readonly destroyRef = inject(DestroyRef);
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly locationService = inject(PhotonLocationService);
  private onChange: (value: string) => void = () => {};
  protected onTouched: () => void = () => {};

  protected readonly control = new FormControl('', { nonNullable: true });
  protected readonly suggestions = signal<LocationSuggestion[]>([]);
  protected readonly loading = signal(false);
  protected readonly searched = signal(false);
  protected readonly error = signal('');

  ngOnInit(): void {
    this.control.valueChanges.pipe(
      takeUntilDestroyed(this.destroyRef),
      tap((value) => {
        this.onChange(value);
        this.onTouched();
        this.locationSelected.emit(null);
        this.suggestions.set([]);
        this.error.set('');
      }),
    ).subscribe();

    this.control.valueChanges.pipe(
      takeUntilDestroyed(this.destroyRef),
      debounceTime(400),
      distinctUntilChanged(),
      switchMap((query) => this.search(query)),
    ).subscribe();
  }

  writeValue(value: string | null): void {
    this.control.setValue(value ?? '', { emitEvent: false });
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    isDisabled ? this.control.disable() : this.control.enable();
  }

  protected selectLocation(event: MatAutocompleteSelectedEvent): void {
    const suggestion = event.option.value as LocationSuggestion;
    this.control.setValue(suggestion.fullLabel, { emitEvent: false });
    this.onChange(suggestion.fullLabel);
    this.onTouched();
    this.locationSelected.emit(suggestion);
    this.autocompleteTrigger?.closePanel();
  }

  @HostListener('document:mousedown', ['$event'])
  protected onDocumentMouseDown(event: MouseEvent): void {
    if (!this.elementRef.nativeElement.contains(event.target as Node)) {
      this.autocompleteTrigger?.closePanel();
    }
  }

  private search(query: string) {
    const value = query.trim();
    if (value.length < 3) {
      this.loading.set(false);
      this.searched.set(false);
      this.suggestions.set([]);
      return of([]);
    }

    this.loading.set(true);
    this.searched.set(true);
    this.error.set('');
    return this.locationService.search(value, this.scope).pipe(
      tap((suggestions) => {
        this.suggestions.set(suggestions);
        this.loading.set(false);
      }),
      catchError(() => {
        this.error.set('Recherche indisponible. Réessayez dans quelques instants.');
        this.suggestions.set([]);
        this.loading.set(false);
        return of([]);
      }),
    );
  }
}
