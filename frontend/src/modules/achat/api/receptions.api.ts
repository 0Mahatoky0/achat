import type { CreateReceptionRequest, ReceptionResponse } from '../types/reception.types';
import { simulateRequest } from './mockRequest';
import { mockStore } from './mockStore';
import { recordAchatEvent, requireBonCommande } from './mockHelpers';

const basePath = '/api/v1/achat/receptions';

function toResponse(receptionId: number): ReceptionResponse {
  const reception = mockStore.receptions.find((item) => item.id === receptionId);
  if (!reception) {
    throw new Error(`Réception ${receptionId} introuvable.`);
  }
  const bonCommande = requireBonCommande(reception.bcId);

  return {
    id: reception.id,
    referenceBr: reception.referenceBR,
    bcId: bonCommande.id,
    referenceBc: bonCommande.reference,
    referenceBl: reception.referenceBL,
    statut: reception.validee
      ? 'VALIDEE'
      : reception.lignes.some((ligne) => ligne.quantiteBl !== ligne.quantiteRecueBr)
        ? 'ECART_SIGNALE'
        : 'BROUILLON',
    stockMisAJour: reception.stockMisAJour,
    dateReception: reception.dateReception,
    dateValidation: reception.validee ? reception.dateValidation ?? reception.dateReception : null,
    lignes: reception.lignes.map((ligne, index) => {
      const ligneBc = bonCommande.lignes.find((item) => item.id === ligne.ligneBcId);
      return {
        id: index + 1,
        ligneBcId: ligne.ligneBcId,
        articleId: ligneBc?.articleId ?? ligne.ligneBcId,
        articleLibelle: ligneBc?.articleLibelle ?? 'Article',
        quantiteCommandee: ligneBc?.quantiteCommandee ?? 0,
        quantiteBl: ligne.quantiteBl,
        quantiteRecueBr: ligne.quantiteRecueBr,
        resteALivrer: Math.max(
          (ligneBc?.quantiteCommandee ?? 0) - (ligneBc?.quantiteRecue ?? 0),
          0
        ),
        conformeQualite: ligne.conformeQualite,
        remarqueEcart: ligne.remarqueEcart ?? null
      };
    })
  };
}

function validateReceptionRequest(request: CreateReceptionRequest) {
  const bonCommande = requireBonCommande(request.bcId);
  if (!request.referenceBl.trim() || request.lignes.length === 0) {
    throw new Error('La référence du BL et au moins une ligne de réception sont obligatoires.');
  }
  const ligneIds = new Set<number>();
  for (const receptionLine of request.lignes) {
    const ligneBc = bonCommande.lignes.find((line) => line.id === receptionLine.ligneBcId);
    if (!ligneBc || ligneIds.has(receptionLine.ligneBcId)) {
      throw new Error(`Ligne de commande ${receptionLine.ligneBcId} invalide ou dupliquée.`);
    }
    ligneIds.add(receptionLine.ligneBcId);
    if (
      receptionLine.quantiteBl < 0 ||
      receptionLine.quantiteRecueBr < 0 ||
      receptionLine.quantiteRecueBr > ligneBc.quantiteCommandee - ligneBc.quantiteRecue
    ) {
      throw new Error(`Quantité de réception invalide pour la ligne ${receptionLine.ligneBcId}.`);
    }
  }
}

export const receptionsApi = {
  listerParBonCommande(bcId: number): Promise<ReceptionResponse[]> {
    return simulateRequest(`${basePath}/bc/${bcId}`, () =>
      mockStore.receptions.filter((item) => item.bcId === bcId).map((item) => toResponse(item.id))
    );
  },

  getById(receptionId: number): Promise<ReceptionResponse> {
    return simulateRequest(`${basePath}/${receptionId}`, () => toResponse(receptionId));
  },

  creerBrouillon(request: CreateReceptionRequest): Promise<ReceptionResponse> {
    return simulateRequest(basePath, () => {
      validateReceptionRequest(request);
      const id = mockStore.prochainNumeroReception++;
      mockStore.receptions.unshift({
        id,
        referenceBR: `BR-${String(id).padStart(4, '0')}`,
        bcId: request.bcId,
        referenceBL: request.referenceBl,
        dateReception: new Date().toISOString(),
        validee: false,
        stockMisAJour: false,
        lignes: request.lignes.map((ligne) => ({ ...ligne }))
      });
      return toResponse(id);
    });
  },

  modifierBrouillon(receptionId: number, request: CreateReceptionRequest): Promise<ReceptionResponse> {
    return simulateRequest(`${basePath}/${receptionId} (correction de brouillon simulée)`, () => {
      const reception = mockStore.receptions.find((item) => item.id === receptionId);
      if (!reception) {
        throw new Error(`Réception ${receptionId} introuvable.`);
      }
      if (reception.validee) {
        throw new Error('Une réception validée ne peut plus être modifiée.');
      }
      if (reception.bcId !== request.bcId) {
        throw new Error('Le bon de commande associé à une réception ne peut pas être remplacé.');
      }
      validateReceptionRequest(request);
      reception.referenceBL = request.referenceBl;
      reception.lignes = request.lignes.map((ligne) => ({ ...ligne }));
      return toResponse(receptionId);
    });
  },

  valider(receptionId: number): Promise<ReceptionResponse> {
    return simulateRequest(`${basePath}/${receptionId}/valider`, () => {
      const reception = mockStore.receptions.find((item) => item.id === receptionId);
      if (!reception) {
        throw new Error(`Réception ${receptionId} introuvable.`);
      }
      if (reception.validee) {
        return toResponse(receptionId);
      }

      const bonCommande = requireBonCommande(reception.bcId);
      for (const receptionLigne of reception.lignes) {
        if (receptionLigne.quantiteBl !== receptionLigne.quantiteRecueBr) {
          throw new Error('Validation impossible : les quantités du BL et du BR doivent correspondre.');
        }
        const ligneBc = bonCommande.lignes.find((item) => item.id === receptionLigne.ligneBcId);
        if (!ligneBc) {
          throw new Error(`Ligne de commande ${receptionLigne.ligneBcId} introuvable.`);
        }
        if (receptionLigne.quantiteRecueBr > ligneBc.quantiteCommandee - ligneBc.quantiteRecue) {
          throw new Error(`La quantité reçue dépasse le reste à livrer pour la ligne ${receptionLigne.ligneBcId}.`);
        }
      }
      for (const receptionLigne of reception.lignes) {
        const ligneBc = bonCommande.lignes.find((item) => item.id === receptionLigne.ligneBcId);
        if (!ligneBc) {
          throw new Error(`Ligne de commande ${receptionLigne.ligneBcId} introuvable.`);
        }
        const bonneQuantite = receptionLigne.conformeQualite ? receptionLigne.quantiteRecueBr : 0;
        ligneBc.quantiteRecue += bonneQuantite;
      }

      reception.validee = true;
      reception.dateValidation = new Date().toISOString();
      reception.stockMisAJour = true;
      const livraisonComplete = bonCommande.lignes.every(
        (ligne) => ligne.quantiteRecue >= ligne.quantiteCommandee
      );
      bonCommande.statut = livraisonComplete ? 'RECEPTIONNEE' : 'LIVRAISON_PARTIELLE';

      recordAchatEvent(
        'RECEPTION_VALIDEE',
        'VALIDATION_RECEPTION',
        'BR',
        receptionId,
        `${reception.referenceBR} validé et stock mis à jour.`,
        'RECEPTIONNAIRE'
      );
      return toResponse(receptionId);
    });
  }
};
