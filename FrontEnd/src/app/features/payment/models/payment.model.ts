export interface Solde {
  /** NOTE: SoldeResponse has no `id` — driverId is the identity. The list endpoint returns Page<SoldeResponse>. */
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

/** ADMIN / ROLE_SERVICE_INTERNAL only on the backend (@PreAuthorize). */
export interface CommissionRequest {
  driverId: string;
  courseId: string;
  montantCourse: number;
}

export type TypeTransaction = 'RECHARGE' | 'COMMISSION';

export interface Transaction {
  id: string;
  type: TypeTransaction;
  montant: number;
  courseId?: string;
  date: string;
}

export const UUID_PATTERN = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
