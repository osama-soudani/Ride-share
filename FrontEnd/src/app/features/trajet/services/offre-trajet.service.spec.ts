import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { OffreTrajetService } from './offre-trajet.service';

describe('OffreTrajetService', () => {
  let service: OffreTrajetService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [OffreTrajetService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(OffreTrajetService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('patches the status endpoint with the selected status', () => {
    service.changerStatut(7, 'EN_COURS').subscribe();

    const request = http.expectOne('/api/trajet/7/statut');
    expect(request.request.method).toBe('PATCH');
    expect(request.request.body).toEqual({ statut: 'EN_COURS' });
    request.flush({ id: 7, statut: 'EN_COURS' });
  });
});
