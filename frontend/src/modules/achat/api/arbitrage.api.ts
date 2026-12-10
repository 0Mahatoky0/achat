import type { UserRole } from '@/shared/types/common.types';
import type { BcResponse } from '../types/bc.types';
import type {
  ComparaisonProformaResponse,
  CritereArbitrageDg,
  SuggestionOffreRequest,
  SuggestionOffreResponse,
  SuggestionSystemeDgResponse,
  ValiderChoixOffreRequest
} from '../types/proforma.types';
import { simulateRequest } from './mockRequest';
import { mockStore } from './mockStore';
import { recordAchatEvent, requireDemande, toBcResponse } from './mockHelpers';

const basePath = '/api/v1/achat/arbitrage';
const seuilDgMontant = 100_000;

export const arbitrageApi = {
  enregistrerSuggestion(
    request: SuggestionOffreRequest,
    auteur: string
  ): Promise<SuggestionOffreResponse> {
    return simulateRequest(`${basePath}/suggestions`, () => {
      const proforma = mockStore.proformas.find((item) => item.id === request.proformaId);
      if (!proforma || proforma.daId !== request.daId) {
        throw new Error('Le pro-forma sélectionné ne correspond pas à cette demande.');
      }

      const suggestion = {
        daId: request.daId,
        proformaId: request.proformaId,
        role: request.roleAvis,
        auteur,
        raison: request.raison,
        dateCreation: new Date().toISOString()
      };
      const currentIndex = mockStore.suggestions.findIndex(
        (item) => item.daId === request.daId && item.role === request.roleAvis
      );
      if (currentIndex >= 0) {
        mockStore.suggestions.splice(currentIndex, 1, suggestion);
      } else {
        mockStore.suggestions.push(suggestion);
      }

      recordAchatEvent(
        'CHOIX_EFFECTUE',
        'SUGGESTION_OFFRE',
        'PROFORMA',
        request.proformaId,
        `${auteur} a enregistré une suggestion motivée.`,
        request.roleAvis
      );

      return {
        id: mockStore.prochainId++,
        daId: request.daId,
        proformaId: request.proformaId,
        fournisseurNom: proforma.fournisseurNom,
        roleAvis: request.roleAvis,
        auteurNom: auteur,
        raison: request.raison,
        dateCreation: suggestion.dateCreation
      };
    });
  },

  confirmerBudget(daId: number, budgetDisponible: boolean, commentaire: string): Promise<void> {
    return simulateRequest(`${basePath}/da/${daId}/budget`, () => {
      requireDemande(daId);
      if (budgetDisponible && !mockStore.budgetConfirmeDaIds.includes(daId)) {
        mockStore.budgetConfirmeDaIds.push(daId);
      }
      if (!budgetDisponible) {
        mockStore.budgetConfirmeDaIds = mockStore.budgetConfirmeDaIds.filter((id) => id !== daId);
      }
      recordAchatEvent(
        'CHOIX_EFFECTUE',
        'CONFIRMATION_BUDGET',
        'DA',
        daId,
        commentaire || (budgetDisponible ? 'Budget disponible.' : 'Budget indisponible.'),
        'FINANCE'
      );
    });
  },

  comparerOffres(
    daId: number,
    critereDg?: CritereArbitrageDg,
    acteurRole: UserRole = 'DEMANDEUR'
  ): Promise<ComparaisonProformaResponse> {
    return simulateRequest(`${basePath}/da/${daId}/comparaison`, () => {
      const demande = requireDemande(daId);
      const offres = mockStore.proformas.filter((item) => item.daId === daId);
      const suggestions = mockStore.suggestions.filter((item) => item.daId === daId);
      const quantiteDemandee = demande.lignes.reduce((sum, line) => sum + line.quantite, 0);
      const meilleurPrix = offres.length ? Math.min(...offres.map((item) => item.prixTotal)) : 0;
      const meilleurDelaiLivraison = offres.length
        ? Math.min(...offres.map((item) => item.delaiLivraisonJours))
        : 0;
      const meilleurDelaiPaiement = offres.length
        ? Math.max(...offres.map((item) => item.delaiPaiementJours))
        : 0;
      let suggestionSystemeDg: SuggestionSystemeDgResponse | null = null;

      if (acteurRole === 'DG' && critereDg) {
        const selected = [...offres].sort((a, b) => {
          if (critereDg === 'DELAI_LIVRAISON') {
            return a.delaiLivraisonJours - b.delaiLivraisonJours;
          }
          if (critereDg === 'DELAI_PAIEMENT') {
            return b.delaiPaiementJours - a.delaiPaiementJours;
          }
          return a.prixTotal - b.prixTotal;
        })[0];

        if (selected) {
          suggestionSystemeDg = {
            daId,
            critereChoisi: critereDg,
            proformaSuggereId: selected.id,
            fournisseurSuggereNom: selected.fournisseurNom,
            montantTotal: selected.prixTotal,
            delaiLivraisonJours: selected.delaiLivraisonJours,
            delaiPaiementJours: selected.delaiPaiementJours,
            justificationRegle: `Offre retenue selon le critère ${critereDg}.`
          };
        }
      }

      return {
        daId,
        seuilDgMontant,
        approbationDgObligatoire:
          demande.lignes.reduce((sum, ligne) => sum + ligne.quantite * ligne.prixUnitaireEstime, 0) >
          seuilDgMontant,
        budgetConfirmeFinance: mockStore.budgetConfirmeDaIds.includes(daId),
        offres: offres.map((item) => {
          const prixUnitaire = item.prixTotal / Math.max(quantiteDemandee, 1);
          const meilleurPrixUnitaire = meilleurPrix / Math.max(quantiteDemandee, 1);
          return {
            id: item.id,
            fournisseurId: item.fournisseurId,
            fournisseurNom: item.fournisseurNom,
            referenceDevis: item.referenceDevis,
            prixUnitaire,
            quantite: quantiteDemandee,
            montantTotal: item.prixTotal,
            delaiLivraisonJours: item.delaiLivraisonJours,
            delaiPaiementJours: item.delaiPaiementJours,
            conditionsPaiement: item.conditionsPaiement,
            avantages: item.avantages || null,
            ecartPrixUnitaire: prixUnitaire - meilleurPrixUnitaire,
            ecartPrixTotal: item.prixTotal - meilleurPrix,
            ecartPourcentagePrix: meilleurPrix > 0 ? ((item.prixTotal - meilleurPrix) / meilleurPrix) * 100 : 0,
            ecartDelaiLivraisonJours: item.delaiLivraisonJours - meilleurDelaiLivraison,
            ecartDelaiPaiementJours: meilleurDelaiPaiement - item.delaiPaiementJours
          };
        }),
        suggestions: suggestions
          .filter((item) => ['ACHAT', 'FINANCE', 'DG'].includes(acteurRole) || item.role === acteurRole)
          .map((item) => ({
            id: item.proformaId,
            daId: item.daId,
            proformaId: item.proformaId,
            fournisseurNom: mockStore.proformas.find((offer) => offer.id === item.proformaId)?.fournisseurNom ?? '',
            roleAvis: item.role,
            auteurNom: item.auteur,
            raison: item.raison,
            dateCreation: item.dateCreation
          })),
        suggestionSystemeDg
      };
    });
  },

  choisirEtLancer(
    request: ValiderChoixOffreRequest,
    decideur: string,
    decideurRole: UserRole
  ): Promise<BcResponse> {
    return simulateRequest(`${basePath}/valider-et-lancer-bc`, () => {
      const demande = requireDemande(request.daId);
      if (!mockStore.budgetConfirmeDaIds.includes(request.daId)) {
        throw new Error('La disponibilité budgétaire doit être confirmée avant le choix final.');
      }
      const offre = mockStore.proformas.find(
        (item) => item.id === request.proformaId && item.daId === request.daId
      );
      if (!offre) {
        throw new Error('L’offre sélectionnée est introuvable.');
      }
      const fournisseursDistincts = new Set(
        mockStore.proformas
          .filter((item) => item.daId === request.daId)
          .map((item) => item.fournisseurId)
      );
      if (fournisseursDistincts.size < 3) {
        throw new Error('Le choix final nécessite trois fournisseurs distincts.');
      }
      const montantEstime = demande.lignes.reduce(
        (sum, ligne) => sum + ligne.quantite * ligne.prixUnitaireEstime,
        0
      );
      const roleRequis: 'DG' | 'FINANCE' = montantEstime > seuilDgMontant ? 'DG' : 'FINANCE';
      if (decideurRole !== roleRequis) {
        throw new Error(`Le choix final doit être validé par le rôle ${roleRequis}.`);
      }
      if (!request.motifDecision.trim()) {
        throw new Error('Le motif du choix est obligatoire.');
      }

      const bcId = mockStore.prochainNumeroBc++;
      const bonCommande = {
        id: bcId,
        reference: `BC-${String(bcId).padStart(4, '0')}`,
        daId: demande.id,
        fournisseurId: offre.fournisseurId,
        fournisseurNom: offre.fournisseurNom,
        montantTotal: offre.prixTotal,
        delaiPaiementJours: offre.delaiPaiementJours,
        statut: 'EN_ATTENTE_LIVRAISON' as const,
        valideParNom: decideur,
        valideParRole: roleRequis,
        motifDecision: request.motifDecision,
        dateLancement: new Date().toISOString(),
        lignes: demande.lignes.map((ligne) => ({
          id: mockStore.prochainId++,
          articleId: ligne.articleId ?? ligne.id,
          articleLibelle: ligne.designation,
          quantiteCommandee: ligne.quantite,
          quantiteRecue: 0,
          prixUnitaire: offre.prixTotal / Math.max(demande.lignes.reduce((sum, line) => sum + line.quantite, 0), 1)
        }))
      };

      mockStore.bonsCommande.unshift(bonCommande);
      demande.statut = 'BC_LANCE';
      demande.historique.push(`Bon de commande ${bonCommande.reference} lancé par ${decideur}.`);
      recordAchatEvent('BC_LANCE', 'LANCEMENT_BC', 'BC', bcId, `${bonCommande.reference} lancé.`, roleRequis);
      return toBcResponse(bonCommande);
    });
  }
};
