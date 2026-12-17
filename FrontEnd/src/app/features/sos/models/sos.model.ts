export interface GeoPointDto {
  latitude: number;
  longitude: number;
}

export type TypePanne = 'MECANIQUE' | 'BATTERIE' | 'CREVAISON' | 'PANNE_SECHE' | 'ACCIDENT' | 'AUTRE';
export const TYPES_PANNE: TypePanne[] = ['MECANIQUE', 'BATTERIE', 'CREVAISON', 'PANNE_SECHE', 'ACCIDENT', 'AUTRE'];

export type NiveauUrgence = 'FAIBLE' | 'MOYEN' | 'ELEVE' | 'CRITIQUE';
export const NIVEAUX_URGENCE: NiveauUrgence[] = ['FAIBLE', 'MOYEN', 'ELEVE', 'CRITIQUE'];

export type StatutDemandeSOS = 'EN_ATTENTE' | 'ASSIGNEE' | 'EN_ROUTE' | 'SUR_PLACE' | 'EN_COURS' | 'TERMINEE' | 'ANNULEE';
export const STATUTS_DEMANDE_SOS: StatutDemandeSOS[] = ['EN_ATTENTE', 'ASSIGNEE', 'EN_ROUTE', 'SUR_PLACE', 'EN_COURS', 'TERMINEE', 'ANNULEE'];

export type Specialite = 'MOTEUR' | 'BATTERIE' | 'PNEUS' | 'ELECTRICITE' | 'CARROSSERIE' | 'GENERALISTE';
export const SPECIALITES: Specialite[] = ['MOTEUR', 'BATTERIE', 'PNEUS', 'ELECTRICITE', 'CARROSSERIE', 'GENERALISTE'];

export type StatutMecanicien = 'ACTIF' | 'SUSPENDU';

export interface DemandeSOS {
  id: number;
  idChauffeur: string;
  idCourseRef: string;
  typePanne: TypePanne;
  niveauUrgence: NiveauUrgence;
  position: GeoPointDto;
  statut: StatutDemandeSOS;
  idMecanicien?: number | null;
  coutEstime?: number | null;
  dureeEstimeeMinutes?: number | null;
  dateCreation: string;
  dateAssignation?: string | null;
  dateCloture?: string | null;
}

export interface DemandeSOSRequest {
  idChauffeur: string;
  idCourseRef: string;
  typePanne: TypePanne;
  niveauUrgence: NiveauUrgence;
  position: GeoPointDto;
}

export interface DemandeSOSUpdateRequest {
  typePanne: TypePanne;
  niveauUrgence: NiveauUrgence;
  position: GeoPointDto;
  statut: StatutDemandeSOS;
  idMecanicien?: number | null;
}

/** Operational profile of a mechanic. Identity (name, phone, login) lives in Keycloak. */
export interface Mecanicien {
  id: number;
  /** Keycloak user id (JWT sub, UUID up to 36 chars). */
  idCompte: string;
  specialites: Specialite[];
  position: GeoPointDto;
  rayonInterventionKm: number;
  disponible: boolean;
  statut: StatutMecanicien;
  noteMoyenne?: number | null;
  dateCreation: string;
}

export interface MecanicienRequest {
  idCompte: string;
  specialites: Specialite[];
  position: GeoPointDto;
  rayonInterventionKm: number;
  disponible: boolean;
  statut: StatutMecanicien;
  noteMoyenne?: number | null;
}

export interface Intervention {
  id: number;
  idDemande: number;
  idMecanicien: number;
  diagnostic: string;
  piecesRemplacees: string[];
  dureeMinutes: number;
  coutFinal: number;
  dateDebut: string;
  dateFin: string;
}

export interface InterventionRequest {
  idDemande: number;
  idMecanicien: number;
  diagnostic: string;
  piecesRemplacees: string[];
  dureeMinutes: number;
  coutFinal: number;
  dateDebut: string;
  dateFin: string;
}

export interface TerminerRequest {
  diagnostic: string;
  piecesRemplacees: string[];
  dureeMinutes: number;
  coutFinal: number;
  dateDebut: string;
  dateFin: string;
}

export interface Candidat {
  idMecanicien: number;
  idCompte: string;
  specialites: Specialite[];
  noteMoyenne?: number | null;
  position: GeoPointDto;
  distanceKm: number;
}

export interface Estimation {
  idDemande: number;
  estimatedCost: number;
  estimatedDuration: number;
}
