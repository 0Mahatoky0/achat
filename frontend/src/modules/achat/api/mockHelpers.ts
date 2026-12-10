import type { BcResponse } from '../types/bc.types';
import type { FactureResponse, LigneFactureRapprochementResponse } from '../types/facture.types';
import type { EvenementNotificationAchat, TypeDocumentOrigineAchat } from '../types/audit.types';
import type { BonCommandeModel, DemandeAchatModel, FactureModel } from '../types/mock.models';
import { mockStore } from './mockStore';

export function requireDemande(id: number): DemandeAchatModel {
  const demande = mockStore.demandes.find((item) => item.id === id);
  if (!demande) {
    throw new Error(`Demande ${id} introuvable.`);
  }
  return demande;
}

export function requireBonCommande(id: number): BonCommandeModel {
  const bonCommande = mockStore.bonsCommande.find((item) => item.id === id);
  if (!bonCommande) {
    throw new Error(`Bon de commande ${id} introuvable.`);
  }
  return bonCommande;
}

export function requireFacture(id: number): FactureModel {
  const facture = mockStore.factures.find((item) => item.id === id);
  if (!facture) {
    throw new Error(`Facture ${id} introuvable.`);
  }
  return facture;
}

export function toBcResponse(bonCommande: BonCommandeModel): BcResponse {
  return {
    id: bonCommande.id,
    reference: bonCommande.reference,
    daId: bonCommande.daId,
    fournisseurId: bonCommande.fournisseurId,
    fournisseurNom: bonCommande.fournisseurNom,
    montantTotal: bonCommande.montantTotal,
    delaiPaiementJours: bonCommande.delaiPaiementJours,
    statut:
      bonCommande.statut === 'LIVRAISON_PARTIELLE'
        ? 'PARTIELLEMENT_RECU'
        : bonCommande.statut === 'RECEPTIONNEE'
          ? 'RECEPTIONNE'
          : 'LANCE',
    engagementFerme: true,
    valideParNom: bonCommande.valideParNom,
    valideParRole: bonCommande.valideParRole,
    motifDecision: bonCommande.motifDecision,
    dateLancement: bonCommande.dateLancement,
    lignes: bonCommande.lignes.map((ligne) => ({
      id: ligne.id,
      articleId: ligne.articleId,
      articleLibelle: ligne.articleLibelle,
      quantiteCommandee: ligne.quantiteCommandee,
      quantiteRecue: ligne.quantiteRecue,
      resteALivrer: Math.max(ligne.quantiteCommandee - ligne.quantiteRecue, 0),
      prixUnitaire: ligne.prixUnitaire,
      montantLigne: ligne.prixUnitaire * ligne.quantiteCommandee
    }))
  };
}

export function toFactureResponse(facture: FactureModel): FactureResponse {
  const bonCommande = requireBonCommande(facture.bcId);
  const lignes: LigneFactureRapprochementResponse[] = facture.lignes.map((ligne) => {
    const ligneCommande = bonCommande.lignes.find((item) => item.id === ligne.ligneBcId);
    const quantiteRecue = ligneCommande?.quantiteRecue ?? 0;
    const conformeReception = ligne.quantiteFacturee <= quantiteRecue;

    return {
      ligneBcId: ligne.ligneBcId,
      articleLibelle: ligne.articleLibelle,
      quantiteCommandee: ligneCommande?.quantiteCommandee ?? 0,
      quantiteRecue,
      quantiteFacturee: ligne.quantiteFacturee,
      montantFactureLigne: ligne.quantiteFacturee * ligne.prixUnitaireHt,
      conformeReception,
      motifBlocageLigne: conformeReception ? null : 'Quantité facturée supérieure à la quantité reçue.'
    };
  });

  return {
    id: facture.id,
    numeroFactureFournisseur: facture.numeroFournisseur,
    dateFacture: facture.dateFacture,
    bcId: facture.bcId,
    referenceBc: bonCommande.reference,
    fournisseurId: bonCommande.fournisseurId,
    fournisseurNom: bonCommande.fournisseurNom,
    montantTotal: facture.lignes.reduce(
      (total, ligne) => total + ligne.quantiteFacturee * ligne.prixUnitaireHt,
      0
    ),
    statut: facture.statut,
    bloquee: facture.statut === 'BLOQUEE',
    motifBlocage: facture.motifBlocage ?? null,
    dateEcheancePaiement: facture.dateEcheance,
    dateCreation: facture.dateCreation,
    lignes
  };
}

export function recordAchatEvent(
  evenement: EvenementNotificationAchat,
  action: string,
  typeDocumentOrigine: TypeDocumentOrigineAchat,
  documentOrigineId: number,
  message: string,
  acteurRole = 'SYSTEME',
  acteurId?: number
): void {
  const id = mockStore.prochainId++;
  const horodatage = new Date().toISOString();

  mockStore.auditLogs.unshift({
    id,
    acteurNom: acteurRole === 'SYSTEME' ? 'Système' : acteurRole,
    acteurRole,
    acteurId: acteurId ?? null,
    action,
    typeDocumentOrigine,
    documentOrigineId,
    detailsJson: JSON.stringify({ evenement, message }),
    horodatage
  });

  mockStore.notifications.unshift({
    id,
    evenement,
    message,
    typeDocumentOrigine,
    documentOrigineId,
    lue: false,
    dateCreation: horodatage,
    destinataireIds: [1, 2]
  });
}
