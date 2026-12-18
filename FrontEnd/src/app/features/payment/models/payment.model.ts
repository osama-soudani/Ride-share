export interface Solde {
  driverId: string;
  montant: number;
  dateMaj: string;
}

export interface SoldeCreateRequest {
  driverId: string;
  montant: number;
}

export interface SoldeUpdateRequest {
  montant: number;
}

export interface RechargeRequest {
  driverId: string;
  montant: number;
}

export interface CommissionRequest {
  driverId: string;
  courseId: string;
  montantCourse: number;
}

export interface CreateRideFeeRequest {
  driverId: string;
  rideId: string;
}

export type TypeTransaction = 'RECHARGE' | 'COMMISSION' | 'CREATE_RIDE';

export interface Transaction {
  id: string;
  type: TypeTransaction;
  montant: number;
  courseId?: string;
  date: string;
}

export interface CanSeeRidesResponse {
  allowed: boolean;
  currentBalance: number;
  minimumRequired: number;
}

/** Simple ID pattern — alphanumeric, no UUID format required. */
export const SIMPLE_ID_PATTERN = /^[a-zA-Z0-9_-]{3,36}$/;
