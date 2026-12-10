import type { ISODateString, ISODateTimeString } from '@/shared/types/common.types';

export type FactureStatut = 'BLOQUEE' | 'VALIDEE' | 'PAYEE';
export type ModePaiement = 'VIREMENT' | 'CHEQUE' | 'ESPECES';
export type PaiementStatut = 'PLANIFIE' | 'EXECUTE';

export interface LigneFactureInput {
  ligneBcId: number;
  quantiteFacturee: number;
  prixUnitaireFacture: number;
}

export interface CreateFactureRequest {
  bcId: number;
  numeroFactureFournisseur: string;
  dateFacture: ISODateString;
  lignes: LigneFactureInput[];
}

export interface LigneFactureRapprochementResponse {
  ligneBcId: number;
  articleLibelle: string;
  quantiteCommandee: number;
  quantiteRecue: number;
  quantiteFacturee: number;
  montantFactureLigne: number;
  conformeReception: boolean;
  motifBlocageLigne: string | null;
}

export interface FactureResponse {
  id: number;
  numeroFactureFournisseur: string;
  dateFacture: ISODateString;
  bcId: number;
  referenceBc: string;
  fournisseurId: number;
  fournisseurNom: string;
  montantTotal: number;
  statut: FactureStatut;
  bloquee: boolean;
  motifBlocage: string | null;
  dateEcheancePaiement: ISODateString;
  dateCreation: ISODateTimeString;
  lignes: LigneFactureRapprochementResponse[];
}

export interface OrganiserPaiementRequest {
  factureId: number;
  modePaiement: ModePaiement;
  datePaiementPrevue: ISODateString;
  referencePiece?: string;
}

export interface PaiementResponse {
  id: number;
  factureId: number;
  numeroFacture: string;
  montantPaye: number;
  modePaiement: ModePaiement;
  datePaiementPrevue: ISODateString;
  statut: PaiementStatut;
  dateCreation: ISODateTimeString;
}
