import type {
  CreateReclamationRequest,
  ReclamationResponse
} from '../types/reception.types';
import { simulateRequest } from './mockRequest';
import { mockStore } from './mockStore';
import { requireBonCommande, recordAchatEvent } from './mockHelpers';

const basePath = '/api/v1/achat/reclamations';

function toResponse(reclamationId: number): ReclamationResponse {
  const reclamation = mockStore.reclamations.find((item) => item.id === reclamationId);
  if (!reclamation) {
    throw new Error(`Réclamation ${reclamationId} introuvable.`);
  }

  return {
    id: reclamation.id,
    reference: reclamation.reference,
    bcId: reclamation.bcId,
    receptionId: reclamation.receptionId ?? null,
    typeReclamation: reclamation.type,
    description: reclamation.description,
    emailEnvoye: reclamation.emailEnvoye,
    statut: reclamation.statut,
    dateCreation: reclamation.dateCreation
  };
}

export const reclamationsApi = {
  preparerFormulaire(bcId: number, receptionId?: number): Promise<CreateReclamationRequest> {
    return simulateRequest(
      `${basePath}/formulaire?bcId=${bcId}${receptionId ? `&receptionId=${receptionId}` : ''}`,
      () => {
        const bonCommande = requireBonCommande(bcId);
        const reception = receptionId
          ? mockStore.receptions.find((item) => item.id === receptionId)
          : mockStore.receptions.find((item) => item.bcId === bcId);
        return {
          bcId,
          receptionId: reception?.id,
          ligneBcIds: bonCommande.lignes.map((ligne) => ligne.id),
          typeReclamation: 'AUTRE',
          description: ''
        };
      }
    );
  },

  creer(request: CreateReclamationRequest): Promise<ReclamationResponse> {
    return simulateRequest(basePath, () => {
      requireBonCommande(request.bcId);
      if (!request.description.trim()) {
        throw new Error('La description du problème est obligatoire.');
      }
      const id = mockStore.prochainNumeroReclamation++;
      mockStore.reclamations.unshift({
        id,
        reference: `RC-${String(id).padStart(4, '0')}`,
        bcId: request.bcId,
        receptionId: request.receptionId,
        type: request.typeReclamation,
        description: request.description,
        emailEnvoye: true,
        statut: 'ENVOYEE',
        dateCreation: new Date().toISOString()
      });
      recordAchatEvent(
        'RECLAMATION_ENVOYEE',
        'ENVOI_RECLAMATION',
        'RECLAMATION',
        id,
        `Réclamation ${id} envoyée au fournisseur.`,
        'DEMANDEUR'
      );
      return toResponse(id);
    });
  },

  cloturer(reclamationId: number, noteResolution: string): Promise<ReclamationResponse> {
    return simulateRequest(`${basePath}/${reclamationId}/cloturer`, () => {
      const reclamation = mockStore.reclamations.find((item) => item.id === reclamationId);
      if (!reclamation) {
        throw new Error(`Réclamation ${reclamationId} introuvable.`);
      }
      if (!noteResolution.trim()) {
        throw new Error('La note de résolution est obligatoire.');
      }
      reclamation.statut = 'RESOLUE';
      reclamation.description += `\nRésolution : ${noteResolution}`;
      return toResponse(reclamationId);
    });
  },

  listerParBonCommande(bcId: number): Promise<ReclamationResponse[]> {
    return simulateRequest(`${basePath}/bc/${bcId}`, () =>
      mockStore.reclamations
        .filter((item) => item.bcId === bcId)
        .map((item) => toResponse(item.id))
    );
  }
};
