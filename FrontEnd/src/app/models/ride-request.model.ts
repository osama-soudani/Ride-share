export type StatutDemande = 'EN_ATTENTE' | 'ASSOCIEE' | 'EN_COURS' | 'TERMINEE' | 'ANNULEE';

export const STATUTS: StatutDemande[] = ['EN_ATTENTE', 'ASSOCIEE', 'EN_COURS', 'TERMINEE', 'ANNULEE'];

/** Même machine à états que le backend (StatutDemande.transitionsAutorisees). */
export const TRANSITIONS: Record<StatutDemande, StatutDemande[]> = {
  EN_ATTENTE: ['ASSOCIEE', 'ANNULEE'],
  ASSOCIEE: ['EN_ATTENTE', 'EN_COURS', 'ANNULEE'],
  EN_COURS: ['TERMINEE'],
  TERMINEE: [],
  ANNULEE: [],
};

export interface GeoPoint {
  latitude: number;
  longitude: number;
  adresse?: string;
}

export interface DemandeCourse {
  id: string;
  idPassager: string;
  depart: GeoPoint;
  destination: GeoPoint;
  prixPropose: number;
  statut: StatutDemande;
  dateCreation: string;
}

export interface DemandeCourseRequest {
  idPassager: string;
  depart: GeoPoint;
  destination: GeoPoint;
  prixPropose: number;
}
