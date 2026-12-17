export type StatutDemande = 'EN_ATTENTE' | 'ASSOCIEE' | 'EN_COURS' | 'TERMINEE' | 'ANNULEE';

export const STATUTS: StatutDemande[] = [
  'EN_ATTENTE',
  'ASSOCIEE',
  'EN_COURS',
  'TERMINEE',
  'ANNULEE',
];

/** Same state machine as the backend (StatutDemande.transitionsAutorisees). */
export const TRANSITIONS: Record<StatutDemande, StatutDemande[]> = {
  EN_ATTENTE: ['ASSOCIEE', 'ANNULEE'],
  ASSOCIEE: ['EN_ATTENTE', 'EN_COURS', 'ANNULEE'],
  EN_COURS: ['TERMINEE'],
  TERMINEE: [],
  ANNULEE: [],
};

export interface DemandeCourse {
  id: string;
  idPassager: string;
  departAdresse?: string;
  departLatitude: number;
  departLongitude: number;
  destinationAdresse?: string;
  destinationLatitude: number;
  destinationLongitude: number;
  statut: StatutDemande;
  dateCreation: string;
}

export interface DemandeCourseRequest {
  idPassager: string;
  departAdresse?: string;
  departLatitude: number;
  departLongitude: number;
  destinationAdresse?: string;
  destinationLatitude: number;
  destinationLongitude: number;
}
