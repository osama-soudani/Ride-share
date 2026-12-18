import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { LocationSuggestion } from '../models/location-suggestion';
import { PhotonLocationService } from './photon-location.service';

describe('PhotonLocationService', () => {
  let service: PhotonLocationService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [PhotonLocationService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(PhotonLocationService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('keeps unique Greater Tunis suggestions and uses Photon bias parameters', () => {
    let result: LocationSuggestion[] = [];

    service.search('avenue', 'GREATER_TUNIS').subscribe((suggestions) => result = suggestions);

    const request = http.expectOne((req) =>
      req.url === 'https://photon.komoot.io/api/'
      && req.params.get('q') === 'avenue'
      && req.params.get('limit') === '20'
      && req.params.get('lang') === 'fr'
      && req.params.get('countrycode') === 'TN'
      && req.params.get('lat') === '36.8065'
      && req.params.get('lon') === '10.1815'
      && req.params.get('zoom') === '11',
    );
    request.flush({
      features: [
        {
          properties: {
            name: 'Avenue Habib Bourguiba',
            city: 'Tunis',
            state: 'Gouvernorat Tunis',
            countrycode: 'TN',
          },
          geometry: { coordinates: [10.1815, 36.8008] },
        },
        {
          properties: {
            name: 'Avenue Habib Bourguiba',
            city: 'Tunis',
            state: 'Gouvernorat Tunis',
            countrycode: 'TN',
          },
          geometry: { coordinates: [10.1815, 36.8008] },
        },
        {
          properties: {
            name: 'Avenue Ariana',
            city: 'Ariana',
            state: 'Gouvernorat Ariana',
            countrycode: 'TN',
          },
          geometry: { coordinates: [10.1956, 36.8625] },
        },
        {
          properties: {
            name: 'El Mourouj 1',
            district: 'Bir Kassaa',
            state: 'Gouvernorat Ben Arous',
            countrycode: 'TN',
          },
          geometry: { coordinates: [10.2065617, 36.73848] },
        },
        {
          properties: {
            name: 'Avenue Sousse',
            city: 'Sousse',
            state: 'Gouvernorat Sousse',
            countrycode: 'TN',
          },
          geometry: { coordinates: [10.63699, 35.8256] },
        },
      ],
    });

    expect(result).toHaveLength(3);
    expect(result[0].fullLabel).toContain('Avenue Habib Bourguiba');
    expect(result[0].city).toBe('Tunis');
    expect(result.some((suggestion) => suggestion.name === 'El Mourouj 1')).toBe(true);
    expect(result.some((suggestion) => suggestion.name === 'Avenue Ariana')).toBe(true);
    expect(result.some((suggestion) => suggestion.name === 'Avenue Sousse')).toBe(false);
  });

  it('excludes Ben Arous locations in Tunis governorate mode', () => {
    let result: LocationSuggestion[] = [];

    service.search('mourouj', 'TUNIS_GOVERNORATE')
      .subscribe((suggestions) => result = suggestions);

    const request = http.expectOne((req) => req.url === 'https://photon.komoot.io/api/');
    request.flush({
      features: [{
        properties: {
          name: 'El Mourouj 1',
          state: 'Gouvernorat Ben Arous',
          countrycode: 'TN',
        },
        geometry: { coordinates: [10.2065617, 36.73848] },
      }],
    });

    expect(result).toEqual([]);
  });

  it('does not request Photon below three characters', () => {
    let result: LocationSuggestion[] = [];

    service.search('av').subscribe((suggestions) => result = suggestions);

    http.expectNone((req) => req.url === 'https://photon.komoot.io/api/');
    expect(result).toEqual([]);
  });
});
