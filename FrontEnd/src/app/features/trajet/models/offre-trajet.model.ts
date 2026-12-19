export type StatutOffre = 'OUVERTE' | 'COMPLETE' | 'EN_COURS' | 'TERMINEE' | 'ANNULEE';

export interface GeoPoint {
  latitude: number;
  longitude: number;
  adresse?: string;
  ville?: string;
}

export interface OffreTrajet {
  id: number;
  idChauffeur: string;
  origine: GeoPoint;
  destination: GeoPoint;
  horaireDepart: string;
  placesDisponibles: number;
  placesInitiales: number;
  prixParPlace: number;
  prixTotal: number;
  distanceKm: number;
  reservationInstantanee: boolean;
  description?: string;
  statut: StatutOffre;
}

export interface OffreTrajetRequest {
  idChauffeur: string;
  origine: GeoPoint;
  destination: GeoPoint;
  horaireDepart: string;
  placesDisponibles: number;
  reservationInstantanee: boolean;
  description?: string;
}

export interface PlacesRequest {
  nombre: number;
  passengerId: number;
}
