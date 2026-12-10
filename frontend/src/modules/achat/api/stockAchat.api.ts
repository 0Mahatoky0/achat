import type { DistributionStockRequest, DistributionStockResponse, VerificationStockResponse } from '../types/stock.types';
import { simulateRequest } from './mockRequest';
import { recordAchatEvent, requireDemande } from './mockHelpers';
import { mockStore } from './mockStore';

const basePath = '/api/v1/achat/stock';

export const stockAchatApi = {
  verifier(daId: number): Promise<VerificationStockResponse> {
    return simulateRequest(`${basePath}/da/${daId}/verification`, () => {
      const demande = requireDemande(daId);
      const ligne = demande.lignes[0];
      if (!ligne) {
        throw new Error('La demande ne contient aucune ligne à vérifier.');
      }

      const articleId = ligne.articleId ?? ligne.id;
      const quantiteDisponible = mockStore.stockDisponibilites[articleId] ?? 0;
      return {
        daId,
        articleId,
        articleLibelle: ligne.designation,
        disponibleEnStock: quantiteDisponible >= ligne.quantite,
        quantiteDisponible,
        quantiteDemandee: ligne.quantite,
        actionRecommandee: quantiteDisponible >= ligne.quantite ? 'DISTRIBUER_STOCK' : 'CONSULTER_FOURNISSEURS'
      };
    });
  },

  distribuer(request: DistributionStockRequest, acteurAchatId: number): Promise<DistributionStockResponse> {
    return simulateRequest(`${basePath}/distributions`, () => {
      const demande = requireDemande(request.daId);
      const ligne = demande.lignes[0];
      if (demande.lignes.length !== 1) {
        throw new Error('La distribution simulée ne prend en charge qu’une demande à une seule ligne.');
      }
      if (!ligne || request.quantiteDistribuee !== ligne.quantite) {
        throw new Error('La distribution depuis le stock doit couvrir la quantité demandée.');
      }
      const articleId = ligne.articleId ?? ligne.id;
      const quantiteDisponible = mockStore.stockDisponibilites[articleId] ?? 0;
      if (request.quantiteDistribuee > quantiteDisponible) {
        throw new Error('Le stock disponible est insuffisant pour cette distribution.');
      }

      const distributionId = mockStore.prochainId++;
      mockStore.stockDisponibilites[articleId] = quantiteDisponible - request.quantiteDistribuee;
      demande.statut = 'DISTRIBUEE';
      demande.historique.push(`Articles distribués depuis le stock par l’utilisateur ${acteurAchatId}.`);
      recordAchatEvent(
        'STOCK_DISPONIBLE',
        'DISTRIBUTION_STOCK',
        'DA',
        request.daId,
        `Distribution de ${request.quantiteDistribuee} unité(s) depuis le stock.`,
        'ACHAT',
        acteurAchatId
      );
      return {
        distributionId,
        daId: request.daId,
        articleId,
        quantiteDistribuee: request.quantiteDistribuee,
        stockRestant: mockStore.stockDisponibilites[articleId],
        dateDistribution: new Date().toISOString(),
        statutDa: 'CLOTUREE'
      };
    });
  }
};
