import type { UserRole } from '@/shared/types/common.types';
import type { DecisionDaRequest } from '../types/da.types';
import type { DemandeAchatForm, DemandeAchatModel } from '../types/mock.models';
import { simulateRequest } from './mockRequest';
import { mockStore } from './mockStore';
import { recordAchatEvent, requireDemande } from './mockHelpers';

const basePath = '/api/v1/achat/demandes';

export const demandesAchatApi = {
  lister(role: UserRole, userId: number): Promise<DemandeAchatModel[]> {
    const path =
      role === 'DEMANDEUR'
        ? `${basePath}/demandeur/${userId}`
        : role === 'SUPERIEUR'
          ? `${basePath}/en-attente-validation/${userId}`
          : `${basePath}/approuvees-achat`;

    return simulateRequest(path, () => {
      if (role === 'DEMANDEUR') {
        return mockStore.demandes.filter((demande) => demande.demandeurId === userId);
      }
      if (role === 'SUPERIEUR') {
        return mockStore.demandes.filter((demande) => demande.statut === 'EN_ATTENTE_VALIDATION');
      }
      return mockStore.demandes;
    });
  },

  getById(daId: number): Promise<DemandeAchatModel> {
    return simulateRequest(`${basePath}/${daId}`, () => requireDemande(daId));
  },

  creer(request: DemandeAchatForm, demandeurId: number, demandeurNom: string): Promise<DemandeAchatModel> {
    return simulateRequest(basePath, () => {
      const id = mockStore.prochainNumeroDa++;
      const demande: DemandeAchatModel = {
        id,
        numero: `DA-${String(id).padStart(4, '0')}`,
        objet: request.objet,
        demandeurId,
        demandeurNom,
        dateSouhaitee: request.dateSouhaitee,
        centreCout: request.centreCout,
        justification: request.justification,
        statut: 'EN_ATTENTE_VALIDATION',
        lignes: request.lignes.map((ligne) => ({ ...ligne, id: mockStore.prochainId++ })),
        historique: [`Demande soumise par ${demandeurNom}.`]
      };

      mockStore.demandes.unshift(demande);
      recordAchatEvent(
        'DA_SOUMISE',
        'CREATION',
        'DA',
        id,
        `Demande ${demande.numero} soumise.`,
        'DEMANDEUR',
        demandeurId
      );
      return demande;
    });
  },

  modifier(daId: number, request: DemandeAchatForm): Promise<DemandeAchatModel> {
    return simulateRequest(`${basePath}/${daId}`, () => {
      const demande = requireDemande(daId);
      if (demande.statut !== 'REJETEE') {
        throw new Error('Seules les demandes rejetées peuvent être corrigées dans cette maquette.');
      }

      Object.assign(demande, {
        objet: request.objet,
        dateSouhaitee: request.dateSouhaitee,
        centreCout: request.centreCout,
        justification: request.justification,
        statut: 'EN_ATTENTE_VALIDATION' as const,
        motifRejet: undefined,
        lignes: request.lignes.map((ligne) => ({ ...ligne, id: mockStore.prochainId++ }))
      });
      demande.historique.push('Demande corrigée et resoumise.');
      recordAchatEvent('DA_SOUMISE', 'CORRECTION_ET_RESUMISSION', 'DA', daId, `Demande ${demande.numero} resoumise.`, 'DEMANDEUR');
      return demande;
    });
  },

  decider(
    daId: number,
    decision: DecisionDaRequest,
    acteurNom: string,
    acteurId?: number
  ): Promise<DemandeAchatModel> {
    return simulateRequest(`${basePath}/${daId}/validation-hierarchique`, () => {
      const demande = requireDemande(daId);
      if (demande.statut !== 'EN_ATTENTE_VALIDATION') {
        throw new Error('Cette demande n’attend pas de décision hiérarchique.');
      }
      if (decision.statut === 'REJETEE' && !decision.motif?.trim()) {
        throw new Error('Le motif est obligatoire pour rejeter une demande.');
      }

      if (decision.statut === 'REJETEE') {
        demande.statut = 'REJETEE';
        demande.motifRejet = decision.motif;
        demande.historique.push(`Demande rejetée par ${acteurNom} : ${decision.motif}`);
        recordAchatEvent(
          'DA_REJETEE',
          'REJET',
          'DA',
          daId,
          `Demande ${demande.numero} rejetée.`,
          'SUPERIEUR',
          acteurId
        );
      } else {
        demande.statut = 'VERIFICATION_STOCK';
        demande.historique.push(`Demande approuvée par ${acteurNom}.`);
        recordAchatEvent(
          'DA_APPROUVEE',
          'APPROBATION',
          'DA',
          daId,
          `Demande ${demande.numero} approuvée.`,
          'SUPERIEUR',
          acteurId
        );
      }
      return demande;
    });
  },

  marquerDistribuee(daId: number): Promise<DemandeAchatModel> {
    return simulateRequest(`${basePath}/${daId}`, () => {
      const demande = requireDemande(daId);
      demande.statut = 'DISTRIBUEE';
      demande.historique.push('Articles distribués depuis le stock.');
      recordAchatEvent('STOCK_DISPONIBLE', 'DISTRIBUTION_STOCK', 'DA', daId, `Demande ${demande.numero} servie depuis le stock.`, 'ACHAT');
      return demande;
    });
  },

  marquerEnConsultation(daId: number): Promise<DemandeAchatModel> {
    return simulateRequest(`${basePath}/${daId}`, () => {
      const demande = requireDemande(daId);
      demande.statut = 'PROFORMA_A_SAISIR';
      demande.historique.push('Vérification terminée : consultation fournisseur requise.');
      return demande;
    });
  }
};
