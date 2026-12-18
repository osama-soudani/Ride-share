import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable, of } from 'rxjs';
import {
  isPointInLocationScope,
  LocationScope,
} from '../models/location-boundary';
import { LocationSuggestion } from '../models/location-suggestion';

interface PhotonProperties {
  osm_id?: number;
  osm_type?: string;
  name?: string;
  city?: string;
  district?: string;
  county?: string;
  locality?: string;
  street?: string;
  housenumber?: string;
  postcode?: string;
  state?: string;
  country?: string;
  countrycode?: string;
}

interface PhotonFeature {
  properties: PhotonProperties;
  geometry: {
    coordinates: [number, number];
  };
}

interface PhotonResponse {
  features?: PhotonFeature[];
}

@Injectable({ providedIn: 'root' })
export class PhotonLocationService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'https://photon.komoot.io/api/';

  search(query: string, scope: LocationScope = 'GREATER_TUNIS'): Observable<LocationSuggestion[]> {
    const value = query.trim();
    if (value.length < 3) return of([]);

    const params = new HttpParams()
      .set('q', value)
      .set('countrycode', 'TN')
      .set('limit', '20')
      .set('lang', 'fr')
      .set('lat', '36.8065')
      .set('lon', '10.1815')
      .set('zoom', '11');

    return this.http.get<PhotonResponse>(this.apiUrl, { params }).pipe(
      map((response) => this.mapFeatures(response.features ?? [], value, scope)),
    );
  }

  private mapFeatures(
    features: PhotonFeature[],
    query: string,
    scope: LocationScope,
  ): LocationSuggestion[] {
    const seen = new Set<string>();
    const suggestions: Array<{ suggestion: LocationSuggestion; distance: number; index: number }> = [];

    for (let index = 0; index < features.length; index++) {
      const feature = features[index];
      const properties = feature.properties ?? {};
      const [longitude, latitude] = feature.geometry?.coordinates ?? [];
      if (!this.isAllowed(properties, latitude, longitude, scope)) continue;

      const name = properties.name?.trim();
      if (!name) continue;

      const city = properties.city?.trim() || null;
      const district = properties.district?.trim()
        || properties.county?.trim()
        || null;
      const locality = properties.locality?.trim() || null;
      const street = properties.street?.trim() || null;
      const housenumber = properties.housenumber?.trim() || null;
      const postcode = properties.postcode?.trim() || null;
      const state = properties.state?.trim() || null;
      const country = properties.country?.trim() || null;
      const detailParts = [street, housenumber, district, locality, city, postcode].filter(
        (part, index, parts): part is string =>
          !!part && parts.indexOf(part) === index,
      );
      const fullLabelParts = [name, street, housenumber, district, locality, city, postcode].filter(
        (part, index, parts): part is string =>
          !!part && parts.indexOf(part) === index,
      );
      const key = this.normalize(`${name}|${district ?? ''}|${locality ?? ''}|${city ?? ''}`);
      if (seen.has(key)) continue;
      seen.add(key);

      suggestions.push({
        suggestion: {
          label: name,
          fullLabel: fullLabelParts.join(', '),
          detail: detailParts.join(', '),
          name,
          latitude,
          longitude,
          city,
          district,
          postcode,
          state,
          country,
        },
        distance: this.distanceToGreaterTunis(latitude, longitude),
        index,
      });
    }

    const normalizedQuery = this.normalize(query);
    return suggestions
      .sort((a, b) =>
        this.relevance(b.suggestion.name, normalizedQuery)
          - this.relevance(a.suggestion.name, normalizedQuery)
        || a.distance - b.distance
        || a.index - b.index,
      )
      .slice(0, 10)
      .map(({ suggestion }) => suggestion);
  }

  private isAllowed(
    properties: PhotonProperties,
    latitude: number,
    longitude: number,
    scope: LocationScope,
  ): boolean {
    if (
      !Number.isFinite(latitude)
      || !Number.isFinite(longitude)
      || (properties.countrycode && properties.countrycode.toUpperCase() !== 'TN')
      || (properties.country && !this.isTunisia(properties.country))
      || !isPointInLocationScope(scope, longitude, latitude)
    ) {
      return false;
    }

    return true;
  }

  private normalize(value: string): string {
    return value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  private isTunisia(country: string): boolean {
    const normalized = this.normalize(country);
    return normalized === 'tunisie'
      || normalized === 'tunisia'
      || normalized === 'تونس';
  }

  private relevance(name: string, query: string): number {
    const normalizedName = this.normalize(name);
    if (normalizedName === query) return 3;
    if (normalizedName.startsWith(query)) return 2;
    if (normalizedName.includes(query)) return 1;
    return 0;
  }

  private distanceToGreaterTunis(latitude: number, longitude: number): number {
    const latDelta = latitude - 36.8065;
    const lonDelta = longitude - 10.1815;
    return Math.sqrt(latDelta * latDelta + lonDelta * lonDelta);
  }
}
