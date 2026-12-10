import type { ISODateTimeString } from '@/shared/types/common.types';

export type BcStatut = 'LANCE' | 'PARTIELLEMENT_RECU' | 'RECEPTIONNE' | 'CLOTURE';
export type RoleValidateurBc = 'FINANCE' | 'DG';

export interface LigneBcResponse {
  id: number;
  articleId: number;
  articleLibelle: string;
  quantiteCommandee: number;
  quantiteRecue: number;
  resteALivrer: number;
  prixUnitaire: number;
  montantLigne: number;
}

export interface BcResponse {
  id: number;
  reference: string;
  daId: number;
  fournisseurId: number;
  fournisseurNom: string;
  montantTotal: number;
  delaiPaiementJours: number;
  statut: BcStatut;
  engagementFerme: boolean;
  valideParNom: string;
  valideParRole: RoleValidateurBc;
  motifDecision: string;
  dateLancement: ISODateTimeString;
  lignes: LigneBcResponse[];
}
