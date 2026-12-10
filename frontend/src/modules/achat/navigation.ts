import type { UserRole } from '@/shared/types/common.types';

export type AchatMenuId =
  | 'dashboard'
  | 'demandes'
  | 'offres'
  | 'commandes'
  | 'receptions'
  | 'factures'
  | 'reclamations'
  | 'droits';

export interface AchatPageArea {
  title: string;
  description: string;
}

export interface AchatPageDefinition {
  id: AchatMenuId;
  label: string;
  description: string;
  icon: string;
  visibleFor: readonly UserRole[];
  areas: readonly AchatPageArea[];
}

export interface AchatRoleProfile {
  label: string;
  initials: string;
  responsibilities: readonly string[];
}

export const ACHAT_ROLE_PROFILES: Record<UserRole, AchatRoleProfile> = {
  DEMANDEUR: {
    label: 'Demandeur',
    initials: 'DE',
    responsibilities: [
      'Créer et suivre ses demandes d’achat.',
      'Choisir une offre selon le délai dont il a besoin.',
      'Consulter ses commandes et signaler un problème fournisseur.'
    ]
  },
  SUPERIEUR: {
    label: 'Supérieur hiérarchique',
    initials: 'SU',
    responsibilities: [
      'Examiner les demandes soumises.',
      'Approuver ou rejeter une demande en conservant le motif.'
    ]
  },
  ACHAT: {
    label: 'Service Achat',
    initials: 'AC',
    responsibilities: [
      'Vérifier le stock avant toute consultation.',
      'Consulter les fournisseurs et comparer leurs pro-forma.',
      'Suivre les commandes, les réceptions et les réclamations.'
    ]
  },
  FINANCE: {
    label: 'Finance',
    initials: 'FI',
    responsibilities: [
      'Confirmer la disponibilité budgétaire et suggérer une offre.',
      'Traiter les factures et organiser les paiements.',
      'Choisir l’offre lorsque le montant respecte le seuil défini.'
    ]
  },
  DG: {
    label: 'Direction Générale',
    initials: 'DG',
    responsibilities: [
      'Arbitrer et choisir obligatoirement au-delà du seuil d’approbation.',
      'Consulter les suggestions des intervenants et l’aide à la décision.'
    ]
  },
  RECEPTIONNAIRE: {
    label: 'Réceptionnaire',
    initials: 'RE',
    responsibilities: [
      'Contrôler les livraisons par rapport aux bons de commande.',
      'Enregistrer les réceptions et signaler les écarts.'
    ]
  }
};

const allRoles: readonly UserRole[] = [
  'DEMANDEUR',
  'SUPERIEUR',
  'ACHAT',
  'FINANCE',
  'DG',
  'RECEPTIONNAIRE'
];

export const ACHAT_PAGES: readonly AchatPageDefinition[] = [
  {
    id: 'dashboard',
    label: 'Tableau de bord',
    description: 'Vue d’ensemble des activités et des éléments à traiter pour le rôle sélectionné.',
    icon: 'pi pi-home',
    visibleFor: allRoles,
    areas: [
      {
        title: 'Indicateurs',
        description: 'Emplacement des indicateurs de demandes, commandes, réceptions et factures.'
      },
      {
        title: 'À traiter',
        description: 'Liste des tâches prioritaires calculées selon le rôle et le statut des dossiers.'
      },
      {
        title: 'Activité récente',
        description: 'Historique synthétique des décisions et des changements récents.'
      }
    ]
  },
  {
    id: 'demandes',
    label: 'Demandes d’achat',
    description: 'Création, suivi, validation hiérarchique et historique des demandes d’achat.',
    icon: 'pi pi-file-edit',
    visibleFor: ['DEMANDEUR', 'SUPERIEUR', 'ACHAT'],
    areas: [
      {
        title: 'Liste et filtres',
        description: 'Zone prévue pour la recherche, les filtres par statut et les demandes accessibles.'
      },
      {
        title: 'Formulaire multi-lignes',
        description: 'Zone prévue pour le besoin, la justification, la date souhaitée et les articles.'
      },
      {
        title: 'Détail et historique',
        description: 'Zone prévue pour le suivi du statut, les décisions et leurs motifs.'
      }
    ]
  },
  {
    id: 'offres',
    label: 'Comparaison des offres',
    description: 'Consultation des pro-forma, comparaison des critères et suggestions motivées.',
    icon: 'pi pi-chart-bar',
    visibleFor: ['DEMANDEUR', 'ACHAT', 'FINANCE', 'DG'],
    areas: [
      {
        title: 'Offres fournisseurs',
        description: 'Zone prévue pour les pro-forma et le contrôle du minimum de fournisseurs.'
      },
      {
        title: 'Comparaison',
        description: 'Zone prévue pour comparer prix total, délai de livraison et délai de paiement.'
      },
      {
        title: 'Suggestions et arbitrage',
        description: 'Zone prévue pour les avis motivés et l’aide à la décision réservée au DG.'
      }
    ]
  },
  {
    id: 'commandes',
    label: 'Commandes',
    description: 'Consultation des bons de commande et suivi de leur avancement de livraison.',
    icon: 'pi pi-shopping-bag',
    visibleFor: ['DEMANDEUR', 'ACHAT', 'FINANCE', 'DG', 'RECEPTIONNAIRE'],
    areas: [
      {
        title: 'Liste des bons de commande',
        description: 'Zone prévue pour rechercher et consulter les commandes accessibles.'
      },
      {
        title: 'Lignes et reste à livrer',
        description: 'Zone prévue pour les quantités commandées, reçues et restant à livrer.'
      },
      {
        title: 'Historique et documents liés',
        description: 'Zone prévue pour retrouver les réceptions, factures et échanges associés.'
      }
    ]
  },
  {
    id: 'receptions',
    label: 'Réceptions',
    description: 'Contrôle des bons de livraison et enregistrement des réceptions.',
    icon: 'pi pi-inbox',
    visibleFor: ['ACHAT', 'RECEPTIONNAIRE'],
    areas: [
      {
        title: 'Bons en attente de réception',
        description: 'Zone prévue pour les commandes restant à livrer.'
      },
      {
        title: 'Contrôle BL / BR',
        description: 'Zone prévue pour contrôler qualité, quantités reçues et écarts.'
      },
      {
        title: 'Mise à jour et retours',
        description: 'Zone prévue pour le reste à livrer, le stock et les bons de retour.'
      }
    ]
  },
  {
    id: 'factures',
    label: 'Factures',
    description: 'Saisie des factures fournisseurs et rapprochement avec les commandes et réceptions.',
    icon: 'pi pi-receipt',
    visibleFor: ['FINANCE'],
    areas: [
      {
        title: 'Liste des factures',
        description: 'Zone prévue pour les statuts, échéances et factures bloquées.'
      },
      {
        title: 'Rapprochement',
        description: 'Zone prévue pour contrôler les quantités facturées par rapport aux quantités reçues.'
      },
      {
        title: 'Paiements',
        description: 'Zone prévue pour planifier et suivre les paiements autorisés.'
      }
    ]
  },
  {
    id: 'reclamations',
    label: 'Réclamations',
    description: 'Suivi des litiges fournisseurs liés aux commandes et aux réceptions.',
    icon: 'pi pi-megaphone',
    visibleFor: ['DEMANDEUR', 'ACHAT'],
    areas: [
      {
        title: 'Liste et statut',
        description: 'Zone prévue pour consulter les réclamations et leur progression.'
      },
      {
        title: 'Dossier de réclamation',
        description: 'Zone prévue pour le type de problème, sa description et les documents associés.'
      },
      {
        title: 'Échanges fournisseur',
        description: 'Zone prévue pour le suivi des courriels et de la résolution.'
      }
    ]
  },
  {
    id: 'droits',
    label: 'Rôles et droits',
    description: 'Espace de référence pour les rôles, les capacités et les actions disponibles.',
    icon: 'pi pi-shield',
    visibleFor: allRoles,
    areas: [
      {
        title: 'Matrice des rôles',
        description: 'Zone prévue pour présenter les accès fonctionnels de chaque rôle.'
      },
      {
        title: 'Actions disponibles',
        description: 'Zone prévue pour afficher les actions autorisées selon le statut.'
      },
      {
        title: 'Contrôle côté serveur',
        description: 'Les règles d’autorisation doivent toujours être appliquées et vérifiées par le backend.'
      }
    ]
  }
];
