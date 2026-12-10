# Architecture des Services Backend — Module Achat

> Cartographie des services principaux côté backend (**Spring Boot**) définissant les responsabilités métier et les frontières fonctionnelles entre les différents sous-modules.

---

## 1. Services Cœur Métier (Flux Achat)

| Service | Rôle métier | Règles clés associées |
|---|---|---|
| **`DemandeAchatService`** | Gérer le cycle de vie des Demandes d'Achat (création, modification, soumission, validation ou rejet par le supérieur hiérarchique) et conserver l'historique motivé des décisions. | `R1`, `R13` |
| **`StockAchatService`** | Vérifier la disponibilité des articles demandés en magasin avant tout achat, gérer la distribution interne directe (clôture immédiate de la DA) et exécuter l'augmentation unique du stock lors de la validation d'une réception. | `R2`, `R10` |
| **`ProformaService`** | Gérer la consultation des fournisseurs (règle du minimum de 3 fournisseurs), enregistrer les devis pro-forma et calculer les écarts comparatifs (prix unitaire/total, délais de livraison, délais de paiement). | `R3`, `R4` |
| **`ArbitrageAchatService`** | Enregistrer les suggestions motivées des intervenants (Service Achat, Finance, Demandeur), vérifier la disponibilité budgétaire, fournir l'aide à la décision réservée au DG et appliquer la règle d'approbation selon le seuil de `100 000 Ar` (Finance seule vs choix obligatoire du DG). | `R5`, `R6`, `R7`, `R15`, `R17` |
| **`BonCommandeService`** | Générer et lancer le Bon de Commande (engagement ferme irréversible) à partir de l'offre retenue, et suivre son état d'avancement (commandé, partiellement reçu, réceptionné). | `R8` |
| **`ReceptionService`** | Enregistrer les Bons de Réception (`BR`) face aux Bons de Livraison (`BL`), contrôler la conformité (qualité et quantité), calculer le Reste À Livrer (`RAL`) et déclencher la mise à jour unique du stock. | `R9`, `R10` |
| **`RetourFournisseurService`** | Établir et valider les Bons de Retour rattachés à une réception en cas d'articles défectueux ou reçus en trop, en traçant leur impact financier. | `R16` |
| **`ReclamationFournisseurService`** | Gérer les litiges fournisseurs depuis une commande ou réception (détérioration, mauvaise qualité, autre), déclencher l'envoi d'email et assurer le suivi du litige. | Section 6.2 |
| **`FactureAchatService`** | Enregistrer les factures fournisseurs, exécuter le contrôle de rapprochement (commandé / reçu / facturé) et bloquer automatiquement toute facture dont la quantité facturée dépasse la quantité reçue. | `R11` |
| **`PaiementAchatService`** | Planifier et exécuter les règlements uniquement sur les factures validées et non bloquées, en respectant les délais de paiement convenus. | Section 5.11 |

---

## 2. Services Transverses (Gouvernance & Traçabilité)

| Service | Rôle métier | Règles clés associées |
|---|---|---|
| **`AuditAchatService`** | Centraliser l'enregistrement horodaté, autorisé et inaltérable de toutes les actions sensibles, décisions, motifs et liens vers les documents d'origine. | `R12`, `R13`, `R14` |
| **`NotificationAchatService`** | Diffuser les alertes métier aux rôles concernés à chaque changement d'état clé du processus (DA soumise/rejetée, comparatif prêt, BC lancé, facture bloquée, etc.). | Section 5 (User Flow) |

---

## 3. Règles d'architecture entre services (Gouvernance CP)

* **Isolation des données :** Un service métier n'accède jamais directement au `Repository` d'un autre domaine ; toute interaction inter-modules passe exclusivement par l'interface du service concerné.
* **Atomicité transactionnelle :** Les opérations critiques (ex. : validation d'une réception + incrémentation unique du stock + journalisation d'audit) doivent s'exécuter dans une même transaction (`@Transactional`).
* **Traçabilité systématique :** Toute mutation métier significative invoque `AuditAchatService` et `NotificationAchatService`.