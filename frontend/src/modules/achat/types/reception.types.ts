import type { ISODateTimeString } from '@/shared/types/common.types';

export type MotifRetour = 'DEFECTUEUX' | 'TROP_PERCU';
export type TypeReclamation = 'DETERIORATION' | 'MAUVAISE_QUALITE' | 'AUTRE';
export type ReceptionStatut = 'BROUILLON' | 'VALIDEE' | 'ECART_SIGNALE';
export type BonRetourStatut = 'ENREGISTRE' | 'VALIDE';
export type ReclamationStatut = 'ENVOYEE' | 'EN_COURS' | 'RESOLUE';

export interface LigneReceptionInput {
  ligneBcId: number;
  quantiteBl: number;
  quantiteRecueBr: number;
  conformeQualite: boolean;
  remarqueEcart?: string;
}

export interface CreateReceptionRequest {
  bcId: number;
  referenceBl: string;
  lignes: LigneReceptionInput[];
}

export interface LigneReceptionResponse {
  id: number;
  ligneBcId: number;
  articleId: number;
  articleLibelle: string;
  quantiteCommandee: number;
  quantiteBl: number;
  quantiteRecueBr: number;
  resteALivrer: number;
  conformeQualite: boolean;
  remarqueEcart: string | null;
}

export interface ReceptionResponse {
  id: number;
  referenceBr: string;
  bcId: number;
  referenceBc: string;
  referenceBl: string;
  statut: ReceptionStatut;
  stockMisAJour: boolean;
  dateReception: ISODateTimeString;
  dateValidation: ISODateTimeString | null;
  lignes: LigneReceptionResponse[];
}

export interface LigneRetourInput {
  ligneReceptionId: number;
  quantiteRetournee: number;
  motifRetour: MotifRetour;
}

export interface CreateBonRetourRequest {
  receptionId: number;
  motifGlobal: string;
  lignes: LigneRetourInput[];
}

export interface BonRetourResponse {
  id: number;
  reference: string;
  receptionId: number;
  referenceBr: string;
  bcId: number;
  impactFinancier: number;
  statut: BonRetourStatut;
  auteurNom: string;
  dateCreation: ISODateTimeString;
  lignes: LigneRetourInput[];
}

export interface CreateReclamationRequest {
  bcId: number;
  receptionId?: number;
  ligneBcIds: number[];
  typeReclamation: TypeReclamation;
  description: string;
}

export interface ReclamationResponse {
  id: number;
  reference: string;
  bcId: number;
  receptionId: number | null;
  typeReclamation: TypeReclamation;
  description: string;
  emailEnvoye: boolean;
  statut: ReclamationStatut;
  dateCreation: ISODateTimeString;
}
