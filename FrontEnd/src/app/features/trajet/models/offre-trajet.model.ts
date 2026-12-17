export type StatutOffre = 'OUVERTE' | 'COMPLETE' | 'EN_COURS' | 'TERMINEE' | 'ANNULEE';
export type PreferenceGenre = 'TOUS' | 'HOMMES_UNIQUEMENT' | 'FEMMES_UNIQUEMENT';

export interface GeoPoint {
  latitude: number | null;
  longitude: number | null;
  adresse: string | null;
  ville: string;
  delegation: string | null;
}

export interface PointRencontre {
  latitude: number;
  longitude: number;
  adresse: string;
}

export interface PreferencesTrajet {
  climatisation: boolean;
  fumeurAutorise: boolean;
  animauxAutorises: boolean;
  preferenceGenre: PreferenceGenre;
}

export interface OffreTrajet {
  id: number;
  idChauffeur: string;
  idVehicule: number | null;
  origine: GeoPoint;
  destination: GeoPoint;
  pointRencontre: PointRencontre | null;
  horaireDepart: string;
  placesDisponibles: number;
  prixParPlace: number;
  preferences: PreferencesTrajet;
  description: string | null;
  statut: StatutOffre;
}

export type OffreTrajetRequest = Omit<OffreTrajet, 'id' | 'idChauffeur' | 'statut'>;
