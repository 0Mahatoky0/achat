import { reactive } from 'vue';
import type { AchatMockState } from '../types/mock.models';

export const mockStore = reactive<AchatMockState>({
  demandes: [
    {
      id: 142,
      numero: 'DA-0142',
      objet: 'Équipement postes informatiques',
      demandeurId: 1,
      demandeurNom: 'Rivo A.',
      dateSouhaitee: '2026-12-18',
      centreCout: 'Informatique',
      justification: 'Renouvellement des périphériques de l’équipe.',
      statut: 'EN_ATTENTE_VALIDATION',
      lignes: [
        { id: 301, designation: 'Souris sans fil', quantite: 10, prixUnitaireEstime: 3500 },
        { id: 302, designation: 'Clés USB 32 Go', quantite: 10, prixUnitaireEstime: 5000 }
      ],
      historique: ['Demande soumise par Rivo A.']
    },
    {
      id: 143,
      numero: 'DA-0143',
      objet: 'Consommables impression',
      demandeurId: 2,
      demandeurNom: 'Tiana M.',
      dateSouhaitee: '2026-12-15',
      centreCout: 'Administration',
      justification: 'Le stock du secrétariat est épuisé.',
      statut: 'VERIFICATION_STOCK',
      lignes: [
        { id: 303, designation: 'Cartouches d’encre noire', quantite: 6, prixUnitaireEstime: 6500 },
        { id: 304, designation: 'Cartouches couleur', quantite: 4, prixUnitaireEstime: 6250 }
      ],
      historique: ['Demande soumise par Tiana M.', 'Demande approuvée par le supérieur.']
    },
    {
      id: 140,
      numero: 'DA-0140',
      objet: 'Fournitures papeterie T4',
      demandeurId: 1,
      demandeurNom: 'Rivo A.',
      dateSouhaitee: '2026-12-16',
      centreCout: 'Administration',
      justification: 'Fournitures nécessaires à l’archivage de fin d’année.',
      statut: 'CHOIX_EN_COURS',
      lignes: [
        { id: 305, designation: 'Ramettes Papier A4', quantite: 20, prixUnitaireEstime: 5000 },
        { id: 306, designation: 'Classeurs à levier', quantite: 10, prixUnitaireEstime: 2000 }
      ],
      historique: ['Demande soumise.', 'Demande approuvée.', 'Trois pro-forma saisis.']
    },
    {
      id: 145,
      numero: 'DA-0145',
      objet: 'Équipement audio support',
      demandeurId: 1,
      demandeurNom: 'Rivo A.',
      dateSouhaitee: '2026-12-22',
      centreCout: 'Support',
      justification: 'Équiper les nouveaux agents téléconseillers.',
      statut: 'CHOIX_EN_COURS',
      lignes: [{ id: 307, designation: 'Casques micro USB', quantite: 6, prixUnitaireEstime: 15000 }],
      historique: ['Demande soumise.', 'Demande approuvée.', 'Trois pro-forma saisis.']
    },
    {
      id: 144,
      numero: 'DA-0144',
      objet: 'Mobilier salle réunion',
      demandeurId: 1,
      demandeurNom: 'Rivo A.',
      dateSouhaitee: '2026-12-20',
      centreCout: 'Administration',
      justification: 'Aménagement de la salle de réunion annexe.',
      statut: 'REJETEE',
      motifRejet: 'Budget du trimestre dépassé.',
      lignes: [
        { id: 308, designation: 'Chaises ergonomiques', quantite: 5, prixUnitaireEstime: 220000 },
        { id: 309, designation: 'Table de conférence', quantite: 1, prixUnitaireEstime: 150000 }
      ],
      historique: ['Demande soumise.', 'Demande rejetée : budget du trimestre dépassé.']
    },
    {
      id: 139,
      numero: 'DA-0139',
      objet: 'Consommables espace de travail',
      demandeurId: 2,
      demandeurNom: 'Tiana M.',
      dateSouhaitee: '2026-12-12',
      centreCout: 'Administration',
      justification: 'Réapprovisionnement en consommables disponibles en stock.',
      statut: 'VERIFICATION_STOCK',
      lignes: [{ id: 310, designation: 'Ramettes Papier A4', quantite: 4, prixUnitaireEstime: 5000 }],
      historique: ['Demande approuvée par le supérieur.']
    }
  ],
  proformas: [
    { id: 51, daId: 140, fournisseurId: 4, fournisseurNom: 'Bureau Plus', referenceDevis: 'BP-51', prixTotal: 120000, delaiLivraisonJours: 5, delaiPaiementJours: 30, conditionsPaiement: 'À 30 jours', avantages: 'Bon équilibre prix et délai.' },
    { id: 52, daId: 140, fournisseurId: 5, fournisseurNom: 'Papeterie Tana', referenceDevis: 'PT-52', prixTotal: 114000, delaiLivraisonJours: 10, delaiPaiementJours: 15, conditionsPaiement: 'À 15 jours', avantages: 'Prix total le plus bas.' },
    { id: 53, daId: 140, fournisseurId: 6, fournisseurNom: 'Office Mada', referenceDevis: 'OM-53', prixTotal: 126000, delaiLivraisonJours: 3, delaiPaiementJours: 45, conditionsPaiement: 'À 45 jours', avantages: 'Livraison la plus rapide.' },
    { id: 54, daId: 145, fournisseurId: 7, fournisseurNom: 'Digital Store', referenceDevis: 'DS-54', prixTotal: 90000, delaiLivraisonJours: 7, delaiPaiementJours: 30, conditionsPaiement: 'À 30 jours', avantages: 'Stock disponible.' },
    { id: 55, daId: 145, fournisseurId: 8, fournisseurNom: 'Tech Mada', referenceDevis: 'TM-55', prixTotal: 94000, delaiLivraisonJours: 4, delaiPaiementJours: 15, conditionsPaiement: 'À 15 jours', avantages: 'Livraison rapide.' },
    { id: 56, daId: 145, fournisseurId: 9, fournisseurNom: 'Info Center', referenceDevis: 'IC-56', prixTotal: 87000, delaiLivraisonJours: 12, delaiPaiementJours: 45, conditionsPaiement: 'À 45 jours', avantages: 'Prix total le plus bas.' }
  ],
  suggestions: [
    { daId: 140, proformaId: 51, role: 'ACHAT', auteur: 'Service Achat', raison: 'Bon équilibre prix et délai.', dateCreation: '2026-12-09T10:12:00+03:00' }
  ],
  bonsCommande: [
    {
      id: 87, reference: 'BC-0087', daId: 142, fournisseurId: 6, fournisseurNom: 'Office Mada',
      montantTotal: 175000, delaiPaiementJours: 30, statut: 'EN_ATTENTE_LIVRAISON',
      valideParNom: 'Direction Générale', valideParRole: 'DG', motifDecision: 'Choix retenu.',
      dateLancement: '2026-12-08T09:30:00+03:00',
      lignes: [{ id: 801, articleId: 41, articleLibelle: 'Écrans 24 pouces', quantiteCommandee: 5, quantiteRecue: 0, prixUnitaire: 35000 }]
    },
    {
      id: 85, reference: 'BC-0085', daId: 143, fournisseurId: 4, fournisseurNom: 'Bureau Plus',
      montantTotal: 80000, delaiPaiementJours: 30, statut: 'LIVRAISON_PARTIELLE',
      valideParNom: 'Finance', valideParRole: 'FINANCE', motifDecision: 'Offre sélectionnée par la Finance.',
      dateLancement: '2026-12-05T11:00:00+03:00',
      lignes: [
        { id: 805, articleId: 43, articleLibelle: 'Clés USB', quantiteCommandee: 10, quantiteRecue: 10, prixUnitaire: 4500 },
        { id: 806, articleId: 44, articleLibelle: 'Souris sans fil', quantiteCommandee: 10, quantiteRecue: 0, prixUnitaire: 3500 }
      ]
    },
    {
      id: 80, reference: 'BC-0080', daId: 140, fournisseurId: 7, fournisseurNom: 'Digital Store',
      montantTotal: 280000, delaiPaiementJours: 30, statut: 'RECEPTIONNEE',
      valideParNom: 'Finance', valideParRole: 'FINANCE', motifDecision: 'Offre approuvée.',
      dateLancement: '2026-11-25T13:15:00+03:00',
      lignes: [{ id: 800, articleId: 45, articleLibelle: 'Toner', quantiteCommandee: 8, quantiteRecue: 8, prixUnitaire: 35000 }]
    }
  ],
  receptions: [
    {
      id: 60, referenceBR: 'BR-0060', bcId: 80, referenceBL: 'BL-2026-080',
      dateReception: '2026-11-29T09:10:00+03:00', dateValidation: '2026-11-29T09:25:00+03:00', validee: true, stockMisAJour: true,
      lignes: [
        { ligneBcId: 800, quantiteBl: 8, quantiteRecueBr: 8, conformeQualite: true }
      ]
    },
    {
      id: 61, referenceBR: 'BR-0061', bcId: 85, referenceBL: 'BL-2026-085',
      dateReception: '2026-12-06T09:15:00+03:00', dateValidation: '2026-12-06T09:30:00+03:00', validee: true, stockMisAJour: true,
      lignes: [
        { ligneBcId: 805, quantiteBl: 10, quantiteRecueBr: 10, conformeQualite: true },
        { ligneBcId: 806, quantiteBl: 0, quantiteRecueBr: 0, conformeQualite: true }
      ]
    }
  ],
  bonsRetour: [],
  factures: [
    {
      id: 311, numero: 'FA-0311', numeroFournisseur: 'F-2026-118', bcId: 85,
      dateFacture: '2026-12-06', dateEcheance: '2027-01-05', dateCreation: '2026-12-06T10:00:00+03:00', statut: 'BLOQUEE',
      lignes: [
        { ligneBcId: 805, articleLibelle: 'Clés USB', quantiteFacturee: 10, prixUnitaireHt: 4500 },
        { ligneBcId: 806, articleLibelle: 'Souris sans fil', quantiteFacturee: 10, prixUnitaireHt: 3500 }
      ],
      historique: ['Facture bloquée : quantité facturée supérieure à la quantité reçue.', 'Email de non-conformité préparé.'],
      motifBlocage: 'La quantité facturée dépasse la quantité reçue.'
    },
    {
      id: 309, numero: 'FA-0309', numeroFournisseur: 'T-0952', bcId: 80,
      dateFacture: '2026-12-01', dateEcheance: '2026-12-31', dateCreation: '2026-12-01T10:00:00+03:00', statut: 'VALIDEE',
      lignes: [{ ligneBcId: 800, articleLibelle: 'Toner', quantiteFacturee: 8, prixUnitaireHt: 35000 }],
      historique: ['Facture saisie et rapprochée avec la réception.']
    }
  ],
  paiements: [],
  reclamations: [
    {
      id: 12, reference: 'RC-0012', bcId: 80, type: 'DETERIORATION',
      description: 'Carton abîmé à la livraison.', emailEnvoye: true,
      statut: 'ENVOYEE', dateCreation: '2026-12-05T14:30:00+03:00'
    }
  ],
  notifications: [
    {
      id: 1, evenement: 'FACTURE_BLOQUEE', message: 'La facture FA-0311 est bloquée.',
      typeDocumentOrigine: 'FACTURE', documentOrigineId: 311, lue: false,
      dateCreation: '2026-12-06T10:00:00+03:00', destinataireIds: [1, 2]
    }
  ],
  auditLogs: [
    {
      id: 1,
      acteurNom: 'Système',
      acteurRole: 'SYSTEME',
      acteurId: null,
      action: 'BLOCAGE_FACTURE',
      typeDocumentOrigine: 'FACTURE',
      documentOrigineId: 311,
      detailsJson: JSON.stringify({ evenement: 'FACTURE_BLOQUEE', message: 'La facture FA-0311 est bloquée.' }),
      horodatage: '2026-12-06T10:00:00+03:00'
    }
  ],
  budgetConfirmeDaIds: [140],
  stockDisponibilites: { 303: 2, 310: 4 },
  prochainId: 1000,
  prochainNumeroDa: 146,
  prochainNumeroBc: 88,
  prochainNumeroReception: 62,
  prochainNumeroFacture: 312,
  prochainNumeroReclamation: 13,
  prochainFournisseurId: 10
});
