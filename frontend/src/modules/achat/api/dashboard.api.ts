import type { UserRole } from '@/shared/types/common.types';
import type { DashboardSummary, DashboardTask } from '../types/mock.models';
import { simulateRequest } from './mockRequest';
import { mockStore } from './mockStore';

export const dashboardApi = {
  async getSummary(role: UserRole, userId: number): Promise<DashboardSummary> {
    return simulateRequest('/api/v1/achat/tableau-de-bord (agrégation simulée)', () => {
      const tasks: DashboardTask[] = [];
      const demandes = mockStore.demandes.filter(
        (demande) => role !== 'DEMANDEUR' || demande.demandeurId === userId
      );

      if (role === 'SUPERIEUR') {
        demandes
          .filter((demande) => demande.statut === 'EN_ATTENTE_VALIDATION')
          .forEach((demande) =>
            tasks.push({
              titre: `Valider ${demande.numero}`,
              description: demande.objet,
              page: 'demandes',
              entityId: demande.id
            })
          );
      }
      if (role === 'ACHAT') {
        demandes
          .filter((demande) => ['VERIFICATION_STOCK', 'PROFORMA_A_SAISIR'].includes(demande.statut))
          .forEach((demande) =>
            tasks.push({
              titre: `Traiter ${demande.numero}`,
              description: demande.objet,
              page: demande.statut === 'VERIFICATION_STOCK' ? 'demandes' : 'offres',
              entityId: demande.id
            })
          );
      }
      if (role === 'FINANCE') {
        mockStore.factures
          .filter((facture) => facture.statut === 'BLOQUEE')
          .forEach((facture) =>
            tasks.push({
              titre: `Facture ${facture.numero} bloquée`,
              description: facture.motifBlocage ?? 'Rapprochement nécessaire.',
              page: 'factures',
              entityId: facture.id
            })
          );
      }
      if (role === 'DG') {
        demandes
          .filter((demande) => demande.statut === 'CHOIX_EN_COURS')
          .forEach((demande) =>
            tasks.push({
              titre: `Choix final pour ${demande.numero}`,
              description: demande.objet,
              page: 'offres',
              entityId: demande.id
            })
          );
      }
      if (role === 'RECEPTIONNAIRE') {
        mockStore.bonsCommande
          .filter((bc) => bc.statut !== 'RECEPTIONNEE')
          .forEach((bc) =>
            tasks.push({
              titre: `Réceptionner ${bc.reference}`,
              description: bc.fournisseurNom,
              page: 'receptions',
              entityId: bc.id
            })
          );
      }
      if (role === 'DEMANDEUR') {
        demandes
          .filter((demande) => demande.statut === 'REJETEE')
          .forEach((demande) =>
            tasks.push({
              titre: `Corriger ${demande.numero}`,
              description: demande.motifRejet ?? 'Demande rejetée.',
              page: 'demandes',
              entityId: demande.id
            })
          );
      }

      return {
        demandesEnCours: demandes.filter((item) =>
          ['EN_ATTENTE_VALIDATION', 'VERIFICATION_STOCK', 'PROFORMA_A_SAISIR', 'CHOIX_EN_COURS'].includes(item.statut)
        ).length,
        proformasATraiter: demandes.filter((item) =>
          ['PROFORMA_A_SAISIR', 'CHOIX_EN_COURS'].includes(item.statut)
        ).length,
        commandesEnCours: mockStore.bonsCommande.filter((item) => item.statut !== 'RECEPTIONNEE').length,
        facturesBloquees: mockStore.factures.filter((item) => item.statut === 'BLOQUEE').length,
        taches: tasks,
        role
      };
    });
  }
};
