import type { ProformaOffreResponse } from '../types/proforma.types';
import { simulateRequest } from './mockRequest';
import { mockStore } from './mockStore';
import { requireDemande } from './mockHelpers';

const basePath = '/api/v1/achat/proformas';

export interface SaisirProformaInput {
  daId: number;
  fournisseurNom: string;
  prixTotal: number;
  delaiLivraisonJours: number;
  delaiPaiementJours: number;
}

function toResponse(proformaId: number): ProformaOffreResponse {
  const proforma = mockStore.proformas.find((item) => item.id === proformaId);
  if (!proforma) {
    throw new Error(`Pro-forma ${proformaId} introuvable.`);
  }

  const demande = requireDemande(proforma.daId);
  const quantite = demande.lignes.reduce((total, ligne) => total + ligne.quantite, 0);
  const prixUnitaire = quantite > 0 ? proforma.prixTotal / quantite : 0;

  return {
    id: proforma.id,
    fournisseurId: proforma.fournisseurId,
    fournisseurNom: proforma.fournisseurNom,
    referenceDevis: proforma.referenceDevis,
    prixUnitaire,
    quantite,
    montantTotal: proforma.prixTotal,
    delaiLivraisonJours: proforma.delaiLivraisonJours,
    delaiPaiementJours: proforma.delaiPaiementJours,
    conditionsPaiement: proforma.conditionsPaiement,
    avantages: proforma.avantages || null,
    ecartPrixUnitaire: 0,
    ecartPrixTotal: 0,
    ecartPourcentagePrix: 0,
    ecartDelaiLivraisonJours: 0,
    ecartDelaiPaiementJours: 0
  };
}

export const proformasApi = {
  listerParDemande(daId: number): Promise<ProformaOffreResponse[]> {
    return simulateRequest(`${basePath}/da/${daId}`, () =>
      mockStore.proformas.filter((item) => item.daId === daId).map((item) => toResponse(item.id))
    );
  },

  creer(request: SaisirProformaInput): Promise<ProformaOffreResponse> {
    return simulateRequest(basePath, () => {
      const demande = requireDemande(request.daId);
      const fournisseurNom = request.fournisseurNom.trim();
      const quantite = demande.lignes.reduce((total, ligne) => total + ligne.quantite, 0);
      if (
        !fournisseurNom ||
        !Number.isFinite(request.prixTotal) ||
        request.prixTotal <= 0 ||
        quantite <= 0 ||
        !Number.isInteger(request.delaiLivraisonJours) ||
        request.delaiLivraisonJours < 0 ||
        !Number.isInteger(request.delaiPaiementJours) ||
        request.delaiPaiementJours < 0
      ) {
        throw new Error('Renseignez le fournisseur, un prix total positif et des délais valides.');
      }
      if (
        mockStore.proformas.some(
          (item) =>
            item.daId === request.daId &&
            item.fournisseurNom.trim().toLocaleLowerCase() === fournisseurNom.toLocaleLowerCase()
        )
      ) {
        throw new Error('Une pro-forma existe déjà pour ce fournisseur et cette demande.');
      }
      const id = mockStore.prochainId++;
      const fournisseurId = mockStore.prochainFournisseurId++;
      const model = {
        id,
        daId: request.daId,
        fournisseurId,
        fournisseurNom,
        referenceDevis: `PF-${id}`,
        prixTotal: request.prixTotal,
        delaiLivraisonJours: request.delaiLivraisonJours,
        delaiPaiementJours: request.delaiPaiementJours,
        conditionsPaiement: `À ${request.delaiPaiementJours} jours`,
        avantages: ''
      };
      mockStore.proformas.push(model);
      return toResponse(id);
    });
  },

  supprimer(proformaId: number): Promise<void> {
    return simulateRequest(`${basePath}/${proformaId}`, () => {
      const index = mockStore.proformas.findIndex((item) => item.id === proformaId);
      if (index < 0) {
        throw new Error(`Pro-forma ${proformaId} introuvable.`);
      }
      mockStore.proformas.splice(index, 1);
    });
  },

  verifierQuorum(daId: number): Promise<boolean> {
    return simulateRequest(`${basePath}/da/${daId}/quorum`, () => {
      const fournisseurs = new Set(
        mockStore.proformas.filter((item) => item.daId === daId).map((item) => item.fournisseurId)
      );
      return fournisseurs.size >= 3;
    });
  },

  async cloturerSaisie(daId: number): Promise<boolean> {
    const quorumAtteint = await this.verifierQuorum(daId);
    if (!quorumAtteint) {
      return false;
    }

    // Le contrôleur expose le quorum mais pas encore l'action de clôture présente dans la maquette.
    await simulateRequest(`${basePath}/da/${daId}/quorum (transition simulée)`, () => {
      const demande = requireDemande(daId);
      demande.statut = 'CHOIX_EN_COURS';
      demande.historique.push('Saisie des pro-forma clôturée : comparaison disponible.');
    });
    return true;
  }
};
