import type { CreateFactureRequest, FactureResponse } from '../types/facture.types';
import type { FactureModel } from '../types/mock.models';
import { simulateRequest } from './mockRequest';
import { mockStore } from './mockStore';
import { recordAchatEvent, requireBonCommande, requireFacture, toFactureResponse } from './mockHelpers';

const basePath = '/api/v1/achat/factures';

function isBlocked(facture: FactureModel): boolean {
  const bonCommande = requireBonCommande(facture.bcId);
  return facture.lignes.some((ligne) => {
    const ligneBc = bonCommande.lignes.find((item) => item.id === ligne.ligneBcId);
    return ligne.quantiteFacturee > (ligneBc?.quantiteRecue ?? 0);
  });
}

function updateReconciliation(facture: FactureModel): void {
  if (isBlocked(facture)) {
    facture.statut = 'BLOQUEE';
    facture.motifBlocage = 'La quantité facturée dépasse la quantité reçue.';
  } else if (facture.statut !== 'PAYEE') {
    facture.statut = 'VALIDEE';
    facture.motifBlocage = undefined;
  }
}

export const facturesApi = {
  creer(request: CreateFactureRequest, dateEcheance?: string): Promise<FactureResponse> {
    return simulateRequest(basePath, () => {
      const bonCommande = requireBonCommande(request.bcId);
      if (!request.numeroFactureFournisseur.trim() || request.lignes.length === 0) {
        throw new Error('Le numéro fournisseur et au moins une ligne de facture sont obligatoires.');
      }
      const ligneIds = new Set<number>();
      for (const ligne of request.lignes) {
        if (
          ligneIds.has(ligne.ligneBcId) ||
          ligne.quantiteFacturee <= 0 ||
          ligne.prixUnitaireFacture < 0
        ) {
          throw new Error(`Ligne de facture invalide ou dupliquée : ${ligne.ligneBcId}.`);
        }
        ligneIds.add(ligne.ligneBcId);
      }
      const id = mockStore.prochainNumeroFacture++;
      const facture: FactureModel = {
        id,
        numero: `FA-${String(id).padStart(4, '0')}`,
        numeroFournisseur: request.numeroFactureFournisseur,
        bcId: request.bcId,
        dateFacture: request.dateFacture,
        dateEcheance: dateEcheance ?? request.dateFacture,
        dateCreation: new Date().toISOString(),
        statut: 'VALIDEE',
        lignes: request.lignes.map((ligne) => {
          const ligneBc = bonCommande.lignes.find((item) => item.id === ligne.ligneBcId);
          if (!ligneBc) {
            throw new Error(`Ligne de commande ${ligne.ligneBcId} introuvable.`);
          }
          return {
            ligneBcId: ligne.ligneBcId,
            articleLibelle: ligneBc.articleLibelle,
            quantiteFacturee: ligne.quantiteFacturee,
            prixUnitaireHt: ligne.prixUnitaireFacture
          };
        }),
        historique: []
      };

      updateReconciliation(facture);
      facture.historique.push(
        facture.statut === 'BLOQUEE'
          ? 'Facture saisie : non conforme à la réception, bloquée.'
          : 'Facture saisie : conforme à la réception.'
      );
      mockStore.factures.unshift(facture);

      if (facture.statut === 'BLOQUEE') {
        recordAchatEvent(
          'FACTURE_BLOQUEE',
          'BLOCAGE_FACTURE',
          'FACTURE',
          id,
          `La facture ${facture.numero} est bloquée.`,
          'FINANCE'
        );
      }

      return toFactureResponse(facture);
    });
  },

  reevaluer(factureId: number): Promise<FactureResponse> {
    return simulateRequest(`${basePath}/${factureId}/reevaluer-blocage`, () => {
      const facture = requireFacture(factureId);
      updateReconciliation(facture);
      facture.historique.push('Rapprochement recalculé après mise à jour des quantités reçues.');
      return toFactureResponse(facture);
    });
  },

  getById(factureId: number): Promise<FactureResponse> {
    return simulateRequest(`${basePath}/${factureId}`, () => toFactureResponse(requireFacture(factureId)));
  },

  listerBloquees(): Promise<FactureResponse[]> {
    return simulateRequest(`${basePath}/bloquees`, () =>
      mockStore.factures.filter((item) => item.statut === 'BLOQUEE').map(toFactureResponse)
    );
  },

  listerParBonCommande(bcId: number): Promise<FactureResponse[]> {
    return simulateRequest(`${basePath}/bc/${bcId}`, () =>
      mockStore.factures.filter((item) => item.bcId === bcId).map(toFactureResponse)
    );
  },

  relancerFournisseur(factureId: number): Promise<FactureResponse> {
    return simulateRequest(`${basePath}/${factureId}/reevaluer-blocage`, () => {
      const facture = requireFacture(factureId);
      facture.historique.push('Relance fournisseur simulée par la Finance.');
      return toFactureResponse(facture);
    });
  },

  corriger(factureId: number, lignes: FactureModel['lignes']): Promise<FactureResponse> {
    return simulateRequest(`${basePath}/${factureId}/reevaluer-blocage`, () => {
      const facture = requireFacture(factureId);
      facture.lignes = lignes;
      updateReconciliation(facture);
      facture.historique.push('Correction fournisseur enregistrée et rapprochée.');
      return toFactureResponse(facture);
    });
  }
};
