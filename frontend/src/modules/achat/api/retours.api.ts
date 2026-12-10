import type {
  BonRetourResponse,
  CreateBonRetourRequest
} from '../types/reception.types';
import { simulateRequest } from './mockRequest';
import { mockStore } from './mockStore';
import { recordAchatEvent, requireBonCommande } from './mockHelpers';

const basePath = '/api/v1/achat/bons-retour';

function toResponse(returnId: number): BonRetourResponse {
  const bonRetour = mockStore.bonsRetour.find((item) => item.id === returnId);
  if (!bonRetour) {
    throw new Error(`Bon de retour ${returnId} introuvable.`);
  }
  const reception = mockStore.receptions.find((item) => item.id === bonRetour.receptionId);
  if (!reception) {
    throw new Error(`Réception ${bonRetour.receptionId} introuvable.`);
  }

  return {
    id: bonRetour.id,
    reference: bonRetour.reference,
    receptionId: reception.id,
    referenceBr: reception.referenceBR,
    bcId: reception.bcId,
    impactFinancier: bonRetour.impactFinancier,
    statut: bonRetour.statut,
    auteurNom: 'Réceptionnaire',
    dateCreation: bonRetour.dateCreation,
    lignes: bonRetour.lignes
  };
}

export const retoursApi = {
  creer(request: CreateBonRetourRequest): Promise<BonRetourResponse> {
    return simulateRequest(basePath, () => {
      if (!request.motifGlobal.trim() || request.lignes.length === 0) {
        throw new Error('Le motif global et au moins une ligne de retour sont obligatoires.');
      }
      const reception = mockStore.receptions.find((item) => item.id === request.receptionId);
      if (!reception) {
        throw new Error(`Réception ${request.receptionId} introuvable.`);
      }
      if (!reception.validee) {
        throw new Error('Un bon de retour ne peut être créé que depuis une réception validée.');
      }
      const bonCommande = requireBonCommande(reception.bcId);
      if (!receptionLineGuard(request, reception.lignes)) {
        throw new Error('Une ligne du retour ne correspond pas à la réception sélectionnée.');
      }
      const retourLineIds = new Set<number>();
      for (const ligneRetour of request.lignes) {
        const receptionLine = reception.lignes.find(
          (line) => line.ligneBcId === ligneRetour.ligneReceptionId
        );
        if (
          retourLineIds.has(ligneRetour.ligneReceptionId) ||
          ligneRetour.quantiteRetournee <= 0 ||
          ligneRetour.quantiteRetournee > (receptionLine?.quantiteRecueBr ?? 0)
        ) {
          throw new Error(`Quantité de retour invalide pour la ligne ${ligneRetour.ligneReceptionId}.`);
        }
        retourLineIds.add(ligneRetour.ligneReceptionId);
      }
      const impactFinancier = request.lignes.reduce((total, ligneRetour) => {
        const bonCommandeLine = bonCommande.lignes.find((item) => item.id === ligneRetour.ligneReceptionId);
        return total + ligneRetour.quantiteRetournee * (bonCommandeLine?.prixUnitaire ?? 0);
      }, 0);
      const id = mockStore.prochainId++;

      mockStore.bonsRetour.unshift({
        id,
        reference: `BRT-${String(id).slice(-4)}`,
        receptionId: request.receptionId,
        motifGlobal: request.motifGlobal,
        lignes: request.lignes,
        statut: 'ENREGISTRE',
        impactFinancier,
        dateCreation: new Date().toISOString()
      });
      recordAchatEvent(
        'BON_RETOUR_ETABLI',
        'CREATION_BON_RETOUR',
        'BON_RETOUR',
        id,
        `Bon de retour créé pour la réception ${reception.referenceBR}.`,
        'RECEPTIONNAIRE'
      );
      return toResponse(id);
    });
  },

  valider(bonRetourId: number): Promise<BonRetourResponse> {
    return simulateRequest(`${basePath}/${bonRetourId}/valider`, () => {
      const bonRetour = mockStore.bonsRetour.find((item) => item.id === bonRetourId);
      if (!bonRetour) {
        throw new Error(`Bon de retour ${bonRetourId} introuvable.`);
      }
      if (bonRetour.statut === 'VALIDE') {
        return toResponse(bonRetourId);
      }
      bonRetour.statut = 'VALIDE';
      recordAchatEvent(
        'BON_RETOUR_ETABLI',
        'VALIDATION_BON_RETOUR',
        'BON_RETOUR',
        bonRetourId,
        `Bon de retour ${bonRetour.reference} validé.`,
        'ACHAT'
      );
      return toResponse(bonRetourId);
    });
  },

  listerParReception(receptionId: number): Promise<BonRetourResponse[]> {
    return simulateRequest(`${basePath}/reception/${receptionId}`, () =>
      mockStore.bonsRetour
        .filter((item) => item.receptionId === receptionId)
        .map((item) => toResponse(item.id))
    );
  }
};

function receptionLineGuard(
  request: CreateBonRetourRequest,
  receptionLines: Array<{ ligneBcId: number }>
): boolean {
  return request.lignes.every((item) =>
    receptionLines.some((line) => line.ligneBcId === item.ligneReceptionId)
  );
}
