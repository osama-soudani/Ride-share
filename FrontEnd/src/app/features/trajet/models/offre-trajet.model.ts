export type StatutOffre = 'OUVERTE' | 'COMPLETE' | 'EN_COURS' | 'TERMINEE' | 'ANNULEE';
export type PreferenceGenre = 'TOUS' | 'FEMMES_UNIQUEMENT' | 'HOMMES_UNIQUEMENT';

export interface GeoPointDto {
  latitude: number;
  longitude: number;
  adresse?: string;
  ville: string;
  delegation?: string;
}

export interface PreferencesDto {
  climatisation: boolean;
  fumeurAutorise: boolean;
  animauxAutorises: boolean;
  preferenceGenre: PreferenceGenre;
}

export interface OffreTrajet {
  id: number;
  idChauffeur: string;
  origine: GeoPointDto;
  destination: GeoPointDto;
  horaireDepart: string;
  placesDisponibles: number;
  placesInitiales: number;
  prixParPlace: number;
  prixTotal: number;
  distanceKm: number;
  reservationInstantanee: boolean;
  preferences: PreferencesDto;
  description?: string;
  statut: StatutOffre;
}

export interface OffreTrajetRequest {
  idChauffeur: string;
  origine: GeoPointDto;
  destination: GeoPointDto;
  horaireDepart: string;         // ISO format: 2027-01-15T12:00:00
  placesDisponibles: number;
  prixParPlace: number;          // required by backend (even though recalculated)
  reservationInstantanee: boolean;
  preferences: PreferencesDto;
  description?: string;
}

export interface PlacesRequest {
  nombre: number;
  passengerId: number;
}
