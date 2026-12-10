import type { ISODateString, ISODateTimeString } from '@/shared/types/common.types';

export type DaStatut =
  | 'BROUILLON'
  | 'SOUMISE'
  | 'APPROUVEE'
  | 'REJETEE'
  | 'EN_STOCK'
  | 'EN_CONSULTATION'
  | 'CLOTUREE';

export interface CreateDaRequest {
  articleId: number;
  besoin: string;
  justification: string;
  quantite: number;
  dateSouhaitee: ISODateString;
  centreCoutId: number;
}

export type UpdateDaRequest = CreateDaRequest;

export interface DecisionDaRequest {
  statut: 'APPROUVEE' | 'REJETEE';
  motif?: string;
}

export interface HistoriqueDecisionResponse {
  id: number;
  acteurNom: string;
  acteurRole: string;
  action: string;
  motif: string | null;
  dateAction: ISODateTimeString;
}

export interface DaResponse {
  id: number;
  reference: string;
  demandeurId: number;
  demandeurNom: string;
  articleId: number;
  articleLibelle: string;
  besoin: string;
  justification: string;
  quantite: number;
  dateSouhaitee: ISODateString;
  centreCoutId: number;
  centreCoutLibelle: string;
  montantEstime: number;
  statut: DaStatut;
  historique: HistoriqueDecisionResponse[];
}
