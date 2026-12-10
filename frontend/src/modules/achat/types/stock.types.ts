import type { ISODateTimeString } from '@/shared/types/common.types';

export type ActionStockRecommandee = 'DISTRIBUER_STOCK' | 'CONSULTER_FOURNISSEURS';

export interface VerificationStockResponse {
  daId: number;
  articleId: number;
  articleLibelle: string;
  disponibleEnStock: boolean;
  quantiteDisponible: number;
  quantiteDemandee: number;
  actionRecommandee: ActionStockRecommandee;
}

export interface DistributionStockRequest {
  daId: number;
  quantiteDistribuee: number;
  commentaire?: string;
}

export interface DistributionStockResponse {
  distributionId: number;
  daId: number;
  articleId: number;
  quantiteDistribuee: number;
  stockRestant: number;
  dateDistribution: ISODateTimeString;
  statutDa: 'CLOTUREE';
}
