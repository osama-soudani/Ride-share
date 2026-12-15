export interface Evaluation {
  id: string;
  idAuteur: string;
  idCible: string;
  idCourseRef: string;
  note: number;
  commentaire?: string;
  date: string;
}

export interface EvaluationRequest {
  idAuteur: string;
  idCible: string;
  idCourseRef: string;
  note: number;
  commentaire?: string;
}

export interface EvaluationUpdateRequest {
  note: number;
  commentaire?: string;
}

export interface MoyenneResponse {
  idCible: string;
  moyenne: number | null;
  nombre: number;
}

export type StatutSignalement = 'OUVERT' | 'TRAITE';

export interface Signalement {
  id: string;
  idAuteur: string;
  idCible: string;
  motif: string;
  statut: StatutSignalement;
  dateCreation: string;
}

export interface SignalementRequest {
  idAuteur: string;
  idCible: string;
  motif: string;
}

export interface SignalementUpdateRequest {
  motif: string;
}

/** Backend validates Mongo ObjectIds with ^[0-9a-fA-F]{24}$ (@Pattern on the DTOs). */
export const OBJECT_ID = /^[0-9a-fA-F]{24}$/;
