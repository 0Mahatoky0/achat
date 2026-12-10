import type { BcResponse } from '../types/bc.types';
import { simulateRequest } from './mockRequest';
import { mockStore } from './mockStore';
import { requireBonCommande, toBcResponse } from './mockHelpers';

const basePath = '/api/v1/achat/bons-commande';

export const bonsCommandeApi = {
  lister(): Promise<BcResponse[]> {
    return simulateRequest(basePath, () => mockStore.bonsCommande.map(toBcResponse));
  },

  listerEnAttenteReception(): Promise<BcResponse[]> {
    return simulateRequest(`${basePath}/en-attente-reception`, () =>
      mockStore.bonsCommande
        .filter((item) => item.statut !== 'RECEPTIONNEE')
        .map(toBcResponse)
    );
  },

  getById(bcId: number): Promise<BcResponse> {
    return simulateRequest(`${basePath}/${bcId}`, () => toBcResponse(requireBonCommande(bcId)));
  }
};
