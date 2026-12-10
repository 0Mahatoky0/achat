# Plan de travail — Backend et raccordement du module Achat

## Objectif

Répartir l’implémentation du module Achat entre quatre développeurs. Chaque responsable prend en charge les règles métier backend de son domaine, les endpoints REST correspondants, les appels API frontend et les tests nécessaires.

Le périmètre fonctionnel de référence est défini dans les contrats existants sous `bakend/src/main/java/com/amary/erp/achat/service/` et dans les spécifications :

- [Module 1 — Demandes d’achat](./module_achat_contrat_api/module_1_demandes_d_achat_da.md)
- [Module 2 — Stock et distribution interne](./module_achat_contrat_api/module_2_stock_et_distribution_interne.md)
- [Module 3 — Pro-forma et aide à la décision](./module_achat_contrat_api/module_3_pro_forma_et_aide_la_d_cision.md)
- [Module 4 — Bons de commande](./module_achat_contrat_api/module_4_bons_de_commande_bc.md)
- [Module 5 — Réceptions, retours et réclamations](./module_achat_contrat_api/module_5_r_ceptions_retours_et_r_clamations.md)
- [Module 6 — Factures et paiements](./module_achat_contrat_api/module_6_factures_et_paiements.md)
- [Module 7 — Notifications et journal d’audit](./module_achat_contrat_api/module_7_notifications_et_journal_d_audit.md)

## État de départ constaté

- Les interfaces de services, contrôleurs, DTO, modèles et repositories Achat sont déjà présents dans le backend.
- Les classes `service/impl` sont des squelettes : leurs méthodes lèvent actuellement `UnsupportedOperationException("Non implémenté")`.
- Le frontend possède déjà le client partagé `frontend/src/shared/api/httpClient.ts`, mais les API Achat utilisent encore `mockRequest.ts` et `mockStore.ts`.
- L’écran de réception permet de modifier un brouillon, mais cette opération n’existe pas encore dans `ReceptionService` ni dans son contrôleur.
- La liste de factures du frontend est globale ; le contrat backend actuel ne fournit que la liste par commande et la liste des factures bloquées.

Le travail consiste donc à compléter les contrats existants, implémenter réellement les services, puis remplacer progressivement les appels simulés par les appels REST. Ne pas supprimer les simulations avant que l’API correspondante et ses tests soient prêts.

## Répartition des responsabilités

### Développeur 1 — Demandes d’achat et stock

**Backend**

- Implémenter `DemandeAchatService` dans `service/impl/DemandeAchatServiceImpl.java` :
  - créer, modifier et soumettre une DA ;
  - traiter la décision hiérarchique ;
  - consulter une DA et les listes par demandeur, supérieur ou état ;
  - faire évoluer le statut d’une DA avec motif et acteur.
- Méthodes du contrat : `creerDa`, `modifierDa`, `soumettreDa`, `deciderValidationHierarchique`, `getDaById`, `listerDasParDemandeur`, `listerDasEnAttenteValidation`, `listerDasApprouveesPourAchat`, `mettreAJourStatutDa`.
- Implémenter `StockAchatService` dans `service/impl/StockAchatServiceImpl.java` :
  - vérifier la disponibilité du stock pour une DA ;
  - distribuer des articles depuis le stock ;
  - incrémenter le stock à la validation d’une réception, sans double comptabilisation.
- Méthodes du contrat : `verifierDisponibilite`, `distribuerDepuisStock`, `incrementerStockSurReceptionValidee`.
- Compléter les contrôles de validation, la persistance et la traduction des erreurs selon les DTO et les statuts prévus.
- Vérifier les routes déjà exposées par `DemandeAchatController` et `StockAchatController`.

**Frontend**

- Raccorder `demandesAchat.api.ts` et `stockAchat.api.ts` aux endpoints backend via le client HTTP partagé.
- Raccorder les parcours DA dans `DemandesView.vue` : création, modification permise, soumission, décision, détail et historique affiché.
- Raccorder la vérification et la distribution du stock à l’endroit où le parcours métier le demande.
- Retirer les appels simulés de ces deux API une fois leurs routes vérifiées.

**Points de contrôle**

- Une DA ne peut évoluer que selon son état et le rôle autorisé.
- Conserver les motifs des décisions et l’historique.
- Une réception validée ne doit augmenter le stock qu’une seule fois, même si la validation est répétée.

### Développeur 2 — Pro-forma, arbitrage et bons de commande

**Backend**

- Implémenter `ProformaService` :
  - enregistrer et supprimer une pro-forma ;
  - lister les pro-forma d’une DA ;
  - vérifier le quorum de fournisseurs distincts.
- Méthodes du contrat : `enregistrerProforma`, `supprimerProforma`, `listerProformasParDa`, `verifierQuorumFournisseurs`.
- Implémenter `ArbitrageAchatService` :
  - enregistrer les suggestions ;
  - saisir la confirmation budgétaire Finance ;
  - comparer les offres et ne produire la suggestion DG que pour le rôle DG ;
  - valider le choix puis déclencher la création et le lancement du BC.
- Méthodes du contrat : `enregistrerSuggestion`, `confirmerDisponibiliteBudgetaire`, `comparerOffres`, `validerChoixEtLancerBc`.
- Implémenter `BonCommandeService` :
  - récupérer un BC, tous les BC et ceux en attente de réception ;
  - enregistrer l’avancement des réceptions sur les lignes et recalculer les quantités restantes/statut.
- Méthodes du contrat : `genererEtLancerBc`, `getBcById`, `listerTousLesBcs`, `listerBcsEnAttenteReception`, `enregistrerAvancementReception`.
- Veiller à ce que le lancement du BC soit transactionnel et cohérent avec l’arbitrage. Le BC doit être un engagement ferme.

**Frontend**

- Raccorder `proformas.api.ts`, `arbitrage.api.ts` et `bonsCommande.api.ts`.
- Raccorder la saisie des offres, leur comparaison, les suggestions et les décisions dans `OffresView.vue`.
- Raccorder la liste et la fiche BC dans `CommandesView.vue`, y compris les quantités commandées/reçues/restantes et les accès aux documents liés.
- Conserver les filtres et actions par rôle ; ne pas exposer une action interdite simplement parce que le bouton existe côté interface.

**Points de contrôle**

- Exiger au moins trois fournisseurs distincts avant comparaison/décision.
- La Finance confirme le budget avant tout engagement.
- Respecter le seuil de validation : Finance jusqu’à 100 000 Ar inclus, DG obligatoire au-delà.
- Le critère de suggestion système est réservé à la comparaison appelée par le DG.
- Une commande lancée est ferme et ne doit pas être modifiée comme un brouillon.

### Développeur 3 — Réceptions, bons de retour et réclamations

**Backend**

- Implémenter `ReceptionService` :
  - enregistrer un brouillon ;
  - valider une réception ;
  - consulter une réception et les réceptions d’un BC ;
  - calculer la quantité totale reçue validée par ligne BC.
- Méthodes du contrat : `enregistrerBrouillonReception`, `validerReception`, `getReceptionById`, `listerReceptionsParBc`, `getQuantiteTotaleRecueValideeParLigneBc`, auxquelles s’ajoute `modifierBrouillon` pour le parcours d’édition.
- Ajouter au contrat et au contrôleur l’opération de modification d’un brouillon de réception, nécessaire au parcours frontend existant. Prévoir un `PUT /api/v1/achat/receptions/{receptionId}` et une méthode `modifierBrouillon(...)`, ou aligner explicitement l’interface si une autre route est retenue.
- Implémenter `RetourFournisseurService` :
  - créer, valider et lister les bons de retour par réception.
- Méthodes du contrat : `creerBonRetour`, `validerBonRetour`, `listerBonsRetourParReception`.
- Implémenter `ReclamationFournisseurService` :
  - préparer le formulaire depuis le BC/la réception ;
  - créer et envoyer la réclamation ;
  - la clôturer et lister les réclamations du BC.
- Méthodes du contrat : `preparerFormulaireReclamation`, `creerEtEnvoyerReclamation`, `cloreReclamation`, `listerReclamationsParBc`.
- Appeler les services de BC et de stock aux transitions prévues, sans reproduire leurs règles dans les contrôleurs.

**Frontend**

- Raccorder `receptions.api.ts`, `retours.api.ts` et `reclamations.api.ts`.
- Raccorder les listes et fiches BR/bon de retour déjà séparées dans `ReceptionsView.vue`.
- Raccorder la fiche, le formulaire, la validation et la liste des réclamations dans `ReclamationsView.vue`.
- Garder visibles les liens entre BR, BC, bon de retour et réclamation.

**Points de contrôle**

- Refuser la validation si les quantités BL et BR diffèrent.
- Refuser toute quantité reçue supérieure au reste à livrer.
- La validation met à jour le stock et le BC une seule fois.
- Un bon de retour ne peut être créé qu’à partir d’une réception validée ; vérifier les lignes et les quantités retournées.
- Tracer l’impact financier et les motifs des retours.

### Développeur 4 — Factures, paiements, audit et notifications

**Backend**

- Implémenter `FactureAchatService` :
  - enregistrer une facture, effectuer le rapprochement, la réévaluer et la consulter ;
  - lister les factures bloquées et par BC ;
  - marquer une facture payée après paiement effectivement exécuté.
- Méthodes du contrat : `enregistrerFacture`, `reevaluerBlocageFacture`, `getFactureById`, `listerFacturesBloquees`, `listerFacturesParBc`, `marquerFacturePayee`.
- Implémenter `PaiementAchatService` :
  - planifier et exécuter un paiement ;
  - lister les paiements par facture.
- Méthodes du contrat : `planifierPaiement`, `executerPaiement`, `listerPaiementsParFacture`.
- Implémenter `AuditAchatService` et `NotificationAchatService` :
  - enregistrer des événements d’audit immuables et horodatés ;
  - consulter/rechercher les logs ;
  - notifier des rôles ou un utilisateur, lister les notifications et les marquer lues.
- Méthodes audit : `tracerAction`, `consulterHistoriqueDocument`, `rechercherLogsAudit`.
- Méthodes notification : `notifierRoles`, `notifierUtilisateur`, `listerNotificationsUtilisateur`, `marquerCommeLue`.
- Ajouter une route et une méthode de liste globale des factures si l’équipe conserve l’écran global actuel (par exemple `GET /api/v1/achat/factures`). Sinon, documenter et tester le chargement agrégé par BC.
- Vérifier le DTO `FactureResponse` et conserver `dateFacture` alignée entre backend et frontend.

**Frontend**

- Raccorder `factures.api.ts`, `paiements.api.ts` et les méthodes d’audit/notifications de `transverse.api.ts`.
- Raccorder la liste et la fiche détaillée des factures dans `FacturesView.vue`, dont le rapprochement ligne par ligne, les réceptions liées, le statut et les actions disponibles.
- Raccorder l’historique, la planification et l’exécution des paiements.
- Raccorder les notifications dans l’espace commun et les actualiser après une action.
- Retirer ou adapter les fonctions simulées qui ne correspondent pas à un endpoint backend (par exemple correction/relance fournisseur) : ne pas les laisser produire une réussite fictive.

**Points de contrôle**

- Règle R11 : facture bloquée dès qu’une quantité facturée dépasse la quantité reçue validée.
- Aucun paiement ne peut être planifié sur une facture bloquée.
- Le règlement n’est marqué payé qu’après exécution effective ; exiger une référence de transaction.
- Les appels de tous les domaines doivent pouvoir écrire dans le journal d’audit et déclencher les notifications attendues.

## Règles communes d’implémentation

1. **Une seule source de vérité métier :** les règles de statut, de quantité, de rôle et de montant sont appliquées et testées dans le backend. Le frontend affiche ces règles et guide l’utilisateur, mais ne les remplace pas.
2. **Respect des couches existantes :** contrôleur → interface de service → `service/impl` → repositories/modèles. Les contrôleurs restent minces et ne portent pas de calcul métier.
3. **Contrats stables :** préserver les noms de packages, DTO et signatures existants, sauf pour les écarts explicitement signalés dans ce document. Si un contrat change, mettre à jour ensemble interface, implémentation, contrôleur, DTO, frontend et tests.
4. **Raccordement HTTP :** utiliser `frontend/src/shared/api/httpClient.ts`, définir `VITE_API_BASE_URL` pour l’environnement, et transmettre `X-User-Id` et `X-User-Role` via `UserContext` là où le backend les exige.
5. **Pas de repli silencieux vers les mocks :** en mode connecté, afficher les erreurs HTTP ; ne pas retourner une réponse simulée si le serveur échoue. La simulation peut rester disponible uniquement comme mode de développement explicitement choisi.
6. **Erreurs cohérentes :** conserver une forme d’erreur exploitable par `ApiClientError`/`ApiError`, avec les erreurs de champs lorsque nécessaire.
7. **Règles transverses :** les actions sensibles sont autorisées côté serveur selon le rôle et l’état du document. R12–R14 : audit immuable, daté et lié au document d’origine. Règle R10 : mise à jour du stock idempotente.
8. **Qualité :** tests unitaires ciblés des règles métier, tests d’intégration des endpoints principaux, vérification des erreurs et des transitions d’état. Ajouter les migrations si le schéma évolue.

## Dépendances et ordre de coordination

1. **Réunion de démarrage :** confirmer les statuts, DTO, réponses d’erreur, noms des rôles et stratégie de base de données ; convenir des changements `modifierBrouillon` et liste globale des factures.
2. **Développeur 1** stabilise les états/identifiants de DA et l’API stock, puis communique les contrats à **Développeur 2**.
3. **Développeur 2** stabilise les références et DTO BC ; il transmet le contrat BC à **Développeur 3** et à **Développeur 4**.
4. **Développeur 3** livre le contrat de réception validée, les quantités reçues par ligne et les statuts de BR ; **Développeur 4** s’appuie dessus pour le 3-way matching.
5. **Développeur 4** publie tôt le contrat commun d’audit/notification. Les autres développeurs l’appellent via les services, sans écrire directement dans les tables de journal ou de notification.
6. Chaque développeur peut commencer les tests et l’adaptateur frontend sur DTO simulés, mais ne fusionne pas de changements incompatibles aux contrats partagés.

## Critères de fin — par développeur

- Toutes les méthodes des services attribués ont une implémentation réelle et aucun `UnsupportedOperationException("Non implémenté")` restant dans son périmètre.
- Les routes REST sont testées avec succès et retournent les DTO prévus par le contrat.
- Les API frontend attribuées utilisent le backend en mode connecté et transmettent le contexte utilisateur requis.
- Les vues de son périmètre affichent chargement, erreur, statut et actions disponibles sans succès simulé.
- Les tests couvrent les règles métier et au moins un cas d’erreur important par opération critique.
- Les changements sont relus et intégrés avec les développeurs dont les domaines en dépendent.

## Commandes de validation

Depuis la racine du dépôt :

```bash
cd bakend && ./mvnw test
cd frontend && npm run build
```

Le build frontend comprend le contrôle TypeScript et la compilation Vite. Ajouter les commandes de tests d’intégration spécifiques au backend dans le compte rendu de chaque lot.
