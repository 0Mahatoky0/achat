import type { ISODateTimeString } from '@/shared/types/common.types';

export type RoleSuggestionAchat = 'ACHAT' | 'FINANCE' | 'DEMANDEUR';
export type CritereArbitrageDg = 'PRIX' | 'DELAI_LIVRAISON' | 'DELAI_PAIEMENT';

export interface CreateProformaRequest {
  daId: number;
  fournisseurId: number;
  referenceDevis: string;
  prixUnitaire: number;
  quantite: number;
  delaiLivraisonJours: number;
  delaiPaiementJours: number;
  conditionsPaiement: string;
  avantages?: string;
}

export interface ProformaOffreResponse {
  id: number;
  fournisseurId: number;
  fournisseurNom: string;
  referenceDevis: string;
  prixUnitaire: number;
  quantite: number;
  montantTotal: number;
  delaiLivraisonJours: number;
  delaiPaiementJours: number;
  conditionsPaiement: string;
  avantages: string | null;
  ecartPrixUnitaire: number;
  ecartPrixTotal: number;
  ecartPourcentagePrix: number;
  ecartDelaiLivraisonJours: number;
  ecartDelaiPaiementJours: number;
}

export interface SuggestionOffreRequest {
  daId: number;
  proformaId: number;
  roleAvis: RoleSuggestionAchat;
  raison: string;
}

export interface SuggestionOffreResponse {
  id: number;
  daId: number;
  proformaId: number;
  fournisseurNom: string;
  roleAvis: RoleSuggestionAchat;
  auteurNom: string;
  raison: string;
  dateCreation: ISODateTimeString;
}

export interface SuggestionSystemeDgResponse {
  daId: number;
  critereChoisi: CritereArbitrageDg;
  proformaSuggereId: number;
  fournisseurSuggereNom: string;
  montantTotal: number;
  delaiLivraisonJours: number;
  delaiPaiementJours: number;
  justificationRegle: string;
}

export interface ComparaisonProformaResponse {
  daId: number;
  seuilDgMontant: number;
  approbationDgObligatoire: boolean;
  budgetConfirmeFinance: boolean;
  offres: ProformaOffreResponse[];
  suggestions: SuggestionOffreResponse[];
  suggestionSystemeDg?: SuggestionSystemeDgResponse | null;
}

export interface ValiderChoixOffreRequest {
  daId: number;
  proformaId: number;
  critereDg?: CritereArbitrageDg;
  motifDecision: string;
}
