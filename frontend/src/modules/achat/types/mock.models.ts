import type { UserRole } from '@/shared/types/common.types';
import type { FactureStatut, ModePaiement } from './facture.types';
import type {
  AuditLogAchatResponse,
  NotificationAchatResponse
} from './audit.types';
import type { LigneRetourInput, TypeReclamation } from './reception.types';

export type DemandeStatut =
  | 'EN_ATTENTE_VALIDATION'
  | 'REJETEE'
  | 'VERIFICATION_STOCK'
  | 'PROFORMA_A_SAISIR'
  | 'CHOIX_EN_COURS'
  | 'BC_LANCE'
  | 'DISTRIBUEE';

export type BonCommandeStatut = 'EN_ATTENTE_LIVRAISON' | 'LIVRAISON_PARTIELLE' | 'RECEPTIONNEE';

export interface DemandeLigne {
  id: number;
  articleId?: number;
  designation: string;
  quantite: number;
  prixUnitaireEstime: number;
}

export interface DemandeAchatModel {
  id: number;
  numero: string;
  objet: string;
  demandeurId: number;
  demandeurNom: string;
  dateSouhaitee: string;
  centreCout: string;
  justification: string;
  statut: DemandeStatut;
  lignes: DemandeLigne[];
  historique: string[];
  motifRejet?: string;
}

export interface DemandeAchatForm {
  objet: string;
  dateSouhaitee: string;
  centreCout: string;
  justification: string;
  lignes: Array<Omit<DemandeLigne, 'id'>>;
}

export interface ProformaModel {
  id: number;
  daId: number;
  fournisseurId: number;
  fournisseurNom: string;
  referenceDevis: string;
  prixTotal: number;
  delaiLivraisonJours: number;
  delaiPaiementJours: number;
  conditionsPaiement: string;
  avantages: string;
}

export interface SuggestionModel {
  daId: number;
  proformaId: number;
  role: 'ACHAT' | 'FINANCE' | 'DEMANDEUR';
  auteur: string;
  raison: string;
  dateCreation: string;
}

export interface BonCommandeLigneModel {
  id: number;
  articleId: number;
  articleLibelle: string;
  quantiteCommandee: number;
  quantiteRecue: number;
  prixUnitaire: number;
}

export interface BonCommandeModel {
  id: number;
  reference: string;
  daId: number;
  fournisseurId: number;
  fournisseurNom: string;
  montantTotal: number;
  delaiPaiementJours: number;
  statut: BonCommandeStatut;
  valideParNom: string;
  valideParRole: 'FINANCE' | 'DG';
  motifDecision: string;
  dateLancement: string;
  lignes: BonCommandeLigneModel[];
}

export interface ReceptionModel {
  id: number;
  referenceBR: string;
  bcId: number;
  referenceBL: string;
  dateReception: string;
  dateValidation?: string;
  validee: boolean;
  stockMisAJour: boolean;
  lignes: Array<{
    ligneBcId: number;
    quantiteBl: number;
    quantiteRecueBr: number;
    conformeQualite: boolean;
    remarqueEcart?: string;
  }>;
}

export interface BonRetourModel {
  id: number;
  reference: string;
  receptionId: number;
  motifGlobal: string;
  lignes: LigneRetourInput[];
  statut: 'ENREGISTRE' | 'VALIDE';
  impactFinancier: number;
  dateCreation: string;
}

export interface FactureLigneModel {
  ligneBcId: number;
  articleLibelle: string;
  quantiteFacturee: number;
  prixUnitaireHt: number;
}

export interface FactureModel {
  id: number;
  numero: string;
  numeroFournisseur: string;
  bcId: number;
  dateFacture: string;
  dateEcheance: string;
  dateCreation: string;
  statut: FactureStatut;
  lignes: FactureLigneModel[];
  historique: string[];
  motifBlocage?: string;
  paiement?: {
    mode: ModePaiement;
    datePrevue: string;
    referencePiece?: string;
  };
}

export interface ReclamationModel {
  id: number;
  reference: string;
  bcId: number;
  receptionId?: number;
  type: TypeReclamation;
  description: string;
  emailEnvoye: boolean;
  statut: 'ENVOYEE' | 'EN_COURS' | 'RESOLUE';
  dateCreation: string;
}

export interface PaiementModel {
  id: number;
  factureId: number;
  montantPaye: number;
  modePaiement: ModePaiement;
  datePaiementPrevue: string;
  referencePiece?: string;
  statut: 'PLANIFIE' | 'EXECUTE';
  dateCreation: string;
}

export interface AuditLogModel extends AuditLogAchatResponse {
  acteurId: number | null;
}

export interface NotificationModel extends NotificationAchatResponse {
  destinataireIds: number[];
}

export interface AchatMockState {
  demandes: DemandeAchatModel[];
  proformas: ProformaModel[];
  suggestions: SuggestionModel[];
  bonsCommande: BonCommandeModel[];
  receptions: ReceptionModel[];
  bonsRetour: BonRetourModel[];
  factures: FactureModel[];
  paiements: PaiementModel[];
  reclamations: ReclamationModel[];
  notifications: NotificationModel[];
  auditLogs: AuditLogModel[];
  budgetConfirmeDaIds: number[];
  stockDisponibilites: Record<number, number>;
  prochainId: number;
  prochainNumeroDa: number;
  prochainNumeroBc: number;
  prochainNumeroReception: number;
  prochainNumeroFacture: number;
  prochainNumeroReclamation: number;
  prochainFournisseurId: number;
}

export interface DashboardTask {
  titre: string;
  description: string;
  page: string;
  entityId?: number;
}

export interface DashboardSummary {
  demandesEnCours: number;
  proformasATraiter: number;
  commandesEnCours: number;
  facturesBloquees: number;
  taches: DashboardTask[];
  role: UserRole;
}
