import type { OrganiserPaiementRequest, PaiementResponse } from '../types/facture.types';
import { simulateRequest } from './mockRequest';
import { mockStore } from './mockStore';
import { recordAchatEvent, requireFacture } from './mockHelpers';

const basePath = '/api/v1/achat/paiements';

function toResponse(paiementId: number): PaiementResponse {
  const paiement = mockStore.paiements.find((item) => item.id === paiementId);
  const facture = paiement && mockStore.factures.find((item) => item.id === paiement.factureId);
  if (!paiement || !facture) {
    throw new Error(`Paiement ${paiementId} introuvable.`);
  }

  return {
    id: paiement.id,
    factureId: paiement.factureId,
    numeroFacture: facture.numero,
    montantPaye: paiement.montantPaye,
    modePaiement: paiement.modePaiement,
    datePaiementPrevue: paiement.datePaiementPrevue,
    statut: paiement.statut,
    dateCreation: paiement.dateCreation
  };
}

export const paiementsApi = {
  planifier(request: OrganiserPaiementRequest): Promise<PaiementResponse> {
    return simulateRequest(`${basePath}/planifier`, () => {
      const facture = requireFacture(request.factureId);
      if (facture.statut === 'BLOQUEE') {
        throw new Error('Une facture bloquée ne peut pas être payée.');
      }
      if (facture.statut !== 'VALIDEE') {
        throw new Error('Seule une facture validée peut être payée.');
      }
      if (mockStore.paiements.some((item) => item.factureId === request.factureId && item.statut === 'PLANIFIE')) {
        throw new Error('Un paiement est déjà planifié pour cette facture.');
      }
      if (!request.datePaiementPrevue || !request.modePaiement) {
        throw new Error('Le mode et la date prévue du paiement sont obligatoires.');
      }

      const paiement = {
        id: mockStore.prochainId++,
        factureId: request.factureId,
        montantPaye: facture.lignes.reduce(
          (total, ligne) => total + ligne.quantiteFacturee * ligne.prixUnitaireHt,
          0
        ),
        modePaiement: request.modePaiement,
        datePaiementPrevue: request.datePaiementPrevue,
        referencePiece: request.referencePiece,
        statut: 'PLANIFIE' as const,
        dateCreation: new Date().toISOString()
      };
      mockStore.paiements.unshift(paiement);
      facture.paiement = {
        mode: request.modePaiement,
        datePrevue: request.datePaiementPrevue,
        referencePiece: request.referencePiece
      };
      return toResponse(paiement.id);
    });
  },

  executer(paiementId: number, referenceTransaction: string): Promise<PaiementResponse> {
    return simulateRequest(`${basePath}/${paiementId}/executer`, () => {
      const paiement = mockStore.paiements.find((item) => item.id === paiementId);
      if (!paiement) {
        throw new Error(`Paiement ${paiementId} introuvable.`);
      }
      if (!referenceTransaction.trim()) {
        throw new Error('La référence de transaction est obligatoire.');
      }
      if (paiement.statut !== 'PLANIFIE') {
        throw new Error('Ce paiement a déjà été exécuté.');
      }

      const facture = requireFacture(paiement.factureId);
      if (facture.statut !== 'VALIDEE') {
        throw new Error('La facture doit être validée avant l’exécution du paiement.');
      }
      paiement.statut = 'EXECUTE';
      facture.statut = 'PAYEE';
      facture.historique.push(`Paiement exécuté : ${referenceTransaction}.`);
      recordAchatEvent(
        'CHOIX_EFFECTUE',
        'PAIEMENT_EXECUTE',
        'FACTURE',
        facture.id,
        `Paiement exécuté pour la facture ${facture.numero}.`,
        'FINANCE'
      );
      return toResponse(paiementId);
    });
  },

  listerParFacture(factureId: number): Promise<PaiementResponse[]> {
    return simulateRequest(`${basePath}/facture/${factureId}`, () =>
      mockStore.paiements
        .filter((item) => item.factureId === factureId)
        .map((item) => toResponse(item.id))
    );
  }
};
