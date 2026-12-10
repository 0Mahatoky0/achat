# ERP – Module Achat · Contrat d'API

Document de référence commun **frontend / backend**. Version lisible du fichier `erp-achat-openapi.yaml` (le YAML reste la référence machine : serveur factice, génération de code). En cas de doute entre les deux, on corrige les deux dans la même revue.

## Sommaire

1. [Pour commencer](#1-pour-commencer)
2. [Conventions](#2-conventions)
3. [Rôles et écrans](#3-rôles-et-écrans)
4. [Cycles de vie (statuts)](#4-cycles-de-vie-statuts)
5. [Endpoints](#5-endpoints)
6. [Exemples de requêtes et réponses](#6-exemples-de-requêtes-et-réponses)
7. [Règles métier appliquées par le backend](#7-règles-métier-appliquées-par-le-backend)
8. [Codes d'erreur](#8-codes-derreur)
9. [Parcours complet « du besoin au paiement »](#9-parcours-complet--du-besoin-au-paiement-)
10. [Points à confirmer avec le métier](#10-points-à-confirmer-avec-le-métier)

---

## 1. Pour commencer

| | |
|---|---|
| Base URL | `/api/v1` |
| Format | JSON, UTF-8 |
| Authentification | `Authorization: Bearer <JWT>` (sauf `/auth/*`) |
| Langue | Champs en **camelCase français**, énumérations en `MAJUSCULES_SNAKE` |

**Frontend** : lancer un serveur factice depuis le YAML, sans attendre le backend.

```bash
npx @stoplight/prism-cli mock erp-achat-openapi.yaml
```

**Backend (Spring Boot)** : générer les interfaces à partir du YAML (`openapi-generator`) et implémenter les contrôleurs.

---

## 2. Conventions

### 2.1 Formats

| Sujet | Règle |
|---|---|
| **Montants** | Entiers en Ariary (`integer`). Aucun décimal. |
| **TVA** | `tva = round(totalHt × tauxTva)` ; `totalTtc = totalHt + tva`. Le taux vient de `GET /parametres` (20 % aujourd'hui). |
| **Dates métier** | `YYYY-MM-DD` (ex. `2026-12-18`). |
| **Horodatages** | ISO 8601 avec fuseau (ex. `2026-12-10T08:30:00+03:00`). |
| **Affichage** | Le frontend formate en `jj/mm/aaaa`. L'API n'envoie jamais de date déjà formatée. |
| **Numéros lisibles** | `numero` (ex. `DA-0142`, `BC-0087`, `FA-0311`) en plus de l'`id` technique. Le frontend affiche `numero`, appelle l'API avec `id`. |

### 2.2 Listes : pagination, tri, recherche

Toutes les listes acceptent les mêmes paramètres :

| Paramètre | Exemple | Rôle |
|---|---|---|
| `page` | `1` | Page courante (commence à 1) |
| `taille` | `10` | `10`, `25` ou `50` |
| `tri` | `-creeLe,numero` | Champs séparés par des virgules ; préfixe `-` = décroissant |
| `q` | `papier` | Recherche texte |
| `statut` | `PROFORMA_A_SAISIR,CHOIX_EN_COURS` | Codes séparés par des virgules |

Réponse :

```json
{
  "contenu": [ ],
  "page": 1,
  "taille": 10,
  "totalElements": 42,
  "totalPages": 5
}
```

### 2.3 Actions métier

On ne modifie **jamais** un statut avec `PUT`/`PATCH`. Chaque action est un `POST` sur une sous-ressource nommée d'après le verbe métier :

```
POST /demandes-achat/{id}/approbation
POST /demandes-achat/{id}/rejet
POST /demandes-achat/{id}/cloture-pro-formas
POST /factures/{id}/paiement
```

### 2.4 `actionsPossibles` : qui voit quel bouton

Chaque fiche renvoyée par l'API contient `actionsPossibles` : la liste des actions que **l'utilisateur connecté** peut faire **au statut courant**.

```json
"actionsPossibles": ["APPROUVER", "REJETER"]
```

> **Règle frontend** : un bouton d'action n'est affiché que si son code est dans `actionsPossibles`. Le frontend ne recalcule jamais « rôle × statut ». Si la liste est vide, afficher « Aucune action pour ce rôle à ce statut ».

### 2.5 `statut` : libellé et couleur fournis par l'API

```json
"statut": { "code": "CHOIX_EN_COURS", "libelle": "Choix en cours", "niveau": "ACTIF" }
```

| `niveau` | Pastille |
|---|---|
| `OK` | Vert |
| `ATTENTE` | Orange |
| `ERREUR` | Rouge |
| `INFO` | Gris |
| `ACTIF` | Bleu |

Le frontend utilise `niveau` pour la couleur et `libelle` pour le texte.

### 2.6 Visibilité par rôle

Le backend **retire** les champs que le rôle n'a pas le droit de voir. Le frontend n'a rien à filtrer :

- La **suggestion du système** n'existe que pour le **DG** (`403` pour les autres).
- Les **suggestions des autres rôles** (Achat, Finance, demandeur) ne sont visibles que par **ACHAT, FINANCE et DG**. Le DEMANDEUR ne voit que la sienne.
- Le **DEMANDEUR** ne voit que ses propres demandes.

### 2.7 Concurrence : `version` et `If-Match`

Les ressources modifiables ont un champ `version` (entier). Les actions envoient la version qu'elles ont vue :

```
POST /demandes-achat/12/approbation
If-Match: 3
```

Si quelqu'un d'autre a agi entre-temps : `409` avec `code: CONFLIT_VERSION`. Le frontend recharge la fiche et prévient l'utilisateur.

### 2.8 Idempotence : `Idempotency-Key`

Header **obligatoire** (UUID généré par le frontend à l'ouverture de la fenêtre de confirmation) sur les actions qui engagent ou créent un document : choix/BC, réception, saisie de facture, paiement. Un double-clic ou un rejeu réseau ne crée rien en double : le backend renvoie la première réponse.

### 2.9 Emails au fournisseur

Pour les cas « écart de réception » et « facture non conforme » :

1. Le frontend appelle un endpoint `/controle` (simulation, **rien n'est enregistré**).
2. La réponse contient les écarts **et** un `brouillonEmail`.
3. Le frontend l'affiche dans une fenêtre modifiable.
4. L'utilisateur confirme : le frontend appelle l'action réelle avec `email: { objet, message }`.
5. Le backend enregistre, envoie l'email et le trace dans `echanges`.

### 2.10 Format d'erreur

`Content-Type: application/problem+json` (RFC 7807) avec un `code` métier :

```json
{
  "title": "Validation impossible",
  "status": 422,
  "code": "PROFORMAS_INSUFFISANTS",
  "detail": "3 pro-formas minimum, 2 saisis.",
  "erreurs": [
    { "champ": "lignes[0].quantite", "message": "Doit être supérieure à 0" }
  ]
}
```

| HTTP | Quand |
|---|---|
| `400` | Requête mal formée |
| `401` | Jeton absent ou expiré |
| `403` | Rôle non autorisé pour cette action |
| `404` | Ressource inexistante **ou invisible pour ce rôle** |
| `409` | Version périmée, ou statut qui ne permet plus l'action |
| `422` | Donnée invalide ou règle métier non respectée |

---

## 3. Rôles et écrans

### 3.1 Rôles

| Code | Rôle |
|---|---|
| `DEMANDEUR` | Crée ses demandes, choisit selon son délai, réclame |
| `SUPERIEUR` | Approuve ou rejette les demandes |
| `ACHAT` | Stock, pro-formas, suggestions, suivi des commandes |
| `FINANCE` | Budget, choix ≤ seuil, factures, paiements |
| `DG` | Choix > seuil, aide du système |
| `RECEPTIONNAIRE` | Réceptions, bons de retour |

### 3.2 Écrans du menu par rôle

`GET /moi` renvoie les écrans accessibles : le frontend construit le menu **uniquement** à partir de `ecrans`.

| Écran (`ecrans`) | DEMANDEUR | SUPERIEUR | ACHAT | FINANCE | DG | RECEPTIONNAIRE |
|---|:-:|:-:|:-:|:-:|:-:|:-:|
| `TABLEAU_DE_BORD` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| `DEMANDES` | ✓ | ✓ | ✓ | | | |
| `COMPARAISON_OFFRES` | ✓ | | ✓ | ✓ | ✓ | |
| `COMMANDES` | ✓ | | ✓ | ✓ | ✓ | ✓ |
| `RECEPTIONS` | | | ✓ | | | ✓ |
| `FACTURES` | | | | ✓ | | |
| `RECLAMATIONS` | ✓ | | ✓ | | | |
| `ROLES_DROITS` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |

---

## 4. Cycles de vie (statuts)

### 4.1 Demande d'achat

```mermaid
stateDiagram-v2
    [*] --> EN_ATTENTE_VALIDATION: création
    EN_ATTENTE_VALIDATION --> VERIFICATION_STOCK: approbation
    EN_ATTENTE_VALIDATION --> REJETEE: rejet (motif)
    REJETEE --> EN_ATTENTE_VALIDATION: correction + resoumission
    VERIFICATION_STOCK --> DISTRIBUEE: tout est en stock
    VERIFICATION_STOCK --> PROFORMA_A_SAISIR: au moins une ligne à commander
    PROFORMA_A_SAISIR --> CHOIX_EN_COURS: clôture (≥ 3 pro-formas)
    CHOIX_EN_COURS --> BC_LANCE: choix final
    DISTRIBUEE --> [*]
    BC_LANCE --> [*]
```

### 4.2 Bon de commande

```mermaid
stateDiagram-v2
    [*] --> EN_ATTENTE_LIVRAISON: BC lancé
    EN_ATTENTE_LIVRAISON --> LIVRAISON_PARTIELLE: réception avec reste à livrer
    EN_ATTENTE_LIVRAISON --> RECEPTIONNEE: tout reçu
    LIVRAISON_PARTIELLE --> LIVRAISON_PARTIELLE: autre réception partielle
    LIVRAISON_PARTIELLE --> RECEPTIONNEE: tout reçu
```

> Les articles **manquants** et **défectueux** restent « à livrer » : le BC reste en `LIVRAISON_PARTIELLE` tant que le fournisseur n'a pas renvoyé.

### 4.3 Facture

```mermaid
stateDiagram-v2
    [*] --> BLOQUEE: saisie, quantité facturée > reçue
    [*] --> VALIDEE: saisie conforme
    BLOQUEE --> VALIDEE: marchandise reçue ensuite OU facture corrigée
    VALIDEE --> PAYEE: paiement organisé
```

Le statut `BLOQUEE` est **recalculé automatiquement** à chaque réception et à chaque correction de facture.

### 4.4 Réclamation

`ENVOYEE` → `TRAITEE`. Types : `DETERIORATION`, `MAUVAISE_QUALITE`, `AUTRE`.

---

## 5. Endpoints

Légende : **Rôle** = rôle autorisé (le backend répond `403` sinon).

### 5.1 Session et référentiels

| Méthode | Chemin | Rôle | Description |
|---|---|---|---|
| `POST` | `/auth/connexion` | public | Connexion → jetons + utilisateur |
| `POST` | `/auth/rafraichissement` | public | Renouveler le jeton d'accès |
| `GET` | `/moi` | tous | Utilisateur, rôle, écrans du menu |
| `GET` | `/droits` | tous | Matrice « qui peut quoi » (écran Rôles et droits) |
| `GET` | `/parametres` | tous | `seuilDecisionDg`, `nbMinProFormas`, `tauxTva`, `devise` |
| `GET` | `/fournisseurs` | tous | Liste paginée (sélecteur) |
| `GET` | `/centres-cout` | tous | Liste |
| `GET` | `/articles` | tous | Catalogue (aide à la saisie, `q=`) |
| `GET` | `/tableau-de-bord` | tous | Indicateurs + liste « À traiter » du rôle |

### 5.2 Demandes d'achat

| Méthode | Chemin | Rôle | Description | Statut requis → résultat |
|---|---|---|---|---|
| `GET` | `/demandes-achat` | tous | Liste (le demandeur ne voit que les siennes) | |
| `POST` | `/demandes-achat` | DEMANDEUR | Créer et soumettre | → `EN_ATTENTE_VALIDATION` |
| `GET` | `/demandes-achat/{id}` | tous | Fiche complète | |
| `PUT` | `/demandes-achat/{id}` | DEMANDEUR (propriétaire) | Corriger | `REJETEE` |
| `POST` | `/demandes-achat/{id}/resoumission` | DEMANDEUR | Resoumettre | `REJETEE` → `EN_ATTENTE_VALIDATION` |
| `POST` | `/demandes-achat/{id}/approbation` | SUPERIEUR | Approuver | `EN_ATTENTE_VALIDATION` → `VERIFICATION_STOCK` |
| `POST` | `/demandes-achat/{id}/rejet` | SUPERIEUR | Rejeter, `motif` obligatoire | `EN_ATTENTE_VALIDATION` → `REJETEE` |
| `POST` | `/demandes-achat/{id}/verification-stock` | ACHAT | Résultat du stock, ligne par ligne | `VERIFICATION_STOCK` → `DISTRIBUEE` ou `PROFORMA_A_SAISIR` |

L'écran **Comparaison des offres** (liste) utilise `GET /demandes-achat?statut=PROFORMA_A_SAISIR,CHOIX_EN_COURS`. Chaque ligne contient `nbProFormas` et `nbAvis`.

### 5.3 Pro-formas, suggestions et choix

| Méthode | Chemin | Rôle | Description | Statut requis → résultat |
|---|---|---|---|---|
| `GET` | `/demandes-achat/{id}/comparaison` | DEMANDEUR (sienne), ACHAT, FINANCE, DG | Écran de comparaison complet | |
| `POST` | `/demandes-achat/{id}/pro-formas` | ACHAT | Ajouter **un** pro-forma | `PROFORMA_A_SAISIR` |
| `DELETE` | `/demandes-achat/{id}/pro-formas/{proFormaId}` | ACHAT | Supprimer un pro-forma | `PROFORMA_A_SAISIR` |
| `POST` | `/demandes-achat/{id}/cloture-pro-formas` | ACHAT | Valider la saisie | `PROFORMA_A_SAISIR` → `CHOIX_EN_COURS` (≥ 3) |
| `POST` | `/demandes-achat/{id}/suggestions` | ACHAT, FINANCE, DEMANDEUR | Suggérer / sélectionner (une par rôle, remplaçable) | `CHOIX_EN_COURS` |
| `GET` | `/demandes-achat/{id}/suggestion-systeme?critere=` | DG | Aide à la décision (`PRIX`, `DELAI_LIVRAISON`, `DELAI_PAIEMENT`) | `CHOIX_EN_COURS` |
| `POST` | `/demandes-achat/{id}/choix` | FINANCE ou DG (voir `circuitDecision`) | Choix final → crée le BC | `CHOIX_EN_COURS` → `BC_LANCE` |

### 5.4 Commandes

| Méthode | Chemin | Rôle | Description |
|---|---|---|---|
| `GET` | `/bons-commande` | DEMANDEUR, ACHAT, FINANCE, DG, RECEPTIONNAIRE | Liste (écrans Commandes et Réceptions) |
| `GET` | `/bons-commande/{id}` | idem | Fiche : lignes commandé/reçu/reste, historique, échanges |
| `POST` | `/bons-commande/{id}/reclamations` | DEMANDEUR, ACHAT | Réclamer (envoie l'email) |

### 5.5 Réceptions et retours

| Méthode | Chemin | Rôle | Description |
|---|---|---|---|
| `POST` | `/bons-commande/{id}/receptions/controle` | RECEPTIONNAIRE | **Simulation** : écarts + brouillon d'email |
| `POST` | `/bons-commande/{id}/receptions` | RECEPTIONNAIRE | Valider la réception (stock + email + bon de retour) |
| `GET` | `/bons-commande/{id}/receptions` | ACHAT, RECEPTIONNAIRE | Historique des réceptions |
| `GET` | `/bons-retour` | ACHAT, FINANCE, RECEPTIONNAIRE | Liste |
| `GET` | `/bons-retour/{id}` | idem | Détail |

### 5.6 Factures

| Méthode | Chemin | Rôle | Description |
|---|---|---|---|
| `GET` | `/factures` | FINANCE | Liste |
| `POST` | `/factures/controle` | FINANCE | **Simulation** du rapprochement + brouillon d'email |
| `POST` | `/factures` | FINANCE | Saisir la facture reçue du fournisseur |
| `GET` | `/factures/{id}` | FINANCE | Fiche : lignes, rapprochement, historique |
| `POST` | `/factures/{id}/correction` | FINANCE | Facture corrigée par le fournisseur |
| `POST` | `/factures/{id}/relance` | FINANCE | Relancer le fournisseur |
| `POST` | `/factures/{id}/paiement` | FINANCE | Organiser le paiement (refusé si `BLOQUEE`) |

### 5.7 Réclamations et notifications

| Méthode | Chemin | Rôle | Description |
|---|---|---|---|
| `GET` | `/reclamations` | DEMANDEUR, ACHAT | Liste |
| `GET` | `/reclamations/{id}` | idem | Fiche |
| `POST` | `/reclamations/{id}/traitement` | ACHAT | Marquer comme traitée |
| `GET` | `/notifications` | tous | Liste (`nonLues=true`) |
| `POST` | `/notifications/{id}/lue` | tous | Marquer comme lue |

---

## 6. Exemples de requêtes et réponses

### 6.1 Créer une demande (plusieurs lignes)

`POST /demandes-achat`

```json
{
  "objet": "Fournitures de bureau",
  "dateSouhaitee": "2026-12-18",
  "centreCoutId": 2,
  "justification": "Stock épuisé",
  "lignes": [
    { "designation": "Ramette A4 80g", "quantite": 15, "prixUnitaireEstime": 6000 },
    { "designation": "Ramette A3 80g", "quantite": 5,  "prixUnitaireEstime": 6000, "articleId": 31 }
  ]
}
```

Réponse `201` (extrait) :

```json
{
  "id": 140,
  "numero": "DA-0140",
  "objet": "Fournitures de bureau",
  "montantEstime": 120000,
  "circuitDecision": "DG",
  "statut": { "code": "EN_ATTENTE_VALIDATION", "libelle": "En attente de validation", "niveau": "ATTENTE" },
  "lignes": [
    { "id": 301, "designation": "Ramette A4 80g", "quantite": 15, "prixUnitaireEstime": 6000, "totalEstime": 90000 },
    { "id": 302, "designation": "Ramette A3 80g", "quantite": 5,  "prixUnitaireEstime": 6000, "totalEstime": 30000 }
  ],
  "actionsPossibles": [],
  "version": 1
}
```

### 6.2 Rejeter (le motif n'est demandé qu'au clic sur « Rejeter »)

`POST /demandes-achat/140/rejet` · `If-Match: 1`

```json
{ "motif": "Budget du trimestre dépassé" }
```

### 6.3 Résultat de la vérification du stock

`POST /demandes-achat/140/verification-stock`

```json
{ "lignes": [ { "ligneId": 301, "enStock": false }, { "ligneId": 302, "enStock": true } ] }
```

Les lignes `enStock: true` sont distribuées ; seules les autres passent en pro-forma.

### 6.4 Saisir un pro-forma (un par un)

`POST /demandes-achat/140/pro-formas`

```json
{
  "fournisseurId": 7,
  "lignes": [ { "ligneDemandeId": 301, "prixUnitaire": 5700 } ],
  "delaiLivraisonJours": 10,
  "delaiPaiementJours": 15
}
```

Clôturer ensuite : `POST /demandes-achat/140/cloture-pro-formas` → `422 PROFORMAS_INSUFFISANTS` s'il y en a moins de 3.

### 6.5 Écran de comparaison

`GET /demandes-achat/140/comparaison` (vu par FINANCE ; `peutCloturer` et `meilleurs` sont calculés par le serveur)

```json
{
  "demande": { "id": 140, "numero": "DA-0140", "montantEstime": 120000, "circuitDecision": "DG", "nbProFormas": 3 },
  "proFormas": [
    {
      "id": 51, "numero": 1,
      "fournisseur": { "id": 4, "libelle": "Bureau Plus" },
      "lignes": [ { "ligneDemandeId": 301, "designation": "Ramette A4 80g", "quantite": 15, "prixUnitaire": 6000, "total": 90000 } ],
      "prixTotal": 120000, "delaiLivraisonJours": 5, "delaiPaiementJours": 30,
      "avis": ["ACHAT"]
    }
  ],
  "meilleurs": { "prix": 52, "delaiLivraison": 53, "delaiPaiement": 53 },
  "suggestions": [ { "auteurRole": "ACHAT", "proFormaId": 51, "raison": "Bon équilibre prix et délai", "date": "2026-12-09T10:12:00+03:00" } ],
  "peutCloturer": true,
  "actionsPossibles": ["SUGGERER"]
}
```

> **Indicateurs de comparaison (écarts)** : calculés **dans le frontend**, instantanément au clic sur un pro-forma de référence, à partir de `prixTotal`, `delaiLivraisonJours`, `delaiPaiementJours`. `meilleurs` sert au verdict « critères optimaux ».
> Sens des critères : prix plus bas = mieux, livraison plus courte = mieux, **délai de paiement plus long = mieux**.

### 6.6 Suggérer ou sélectionner

`POST /demandes-achat/140/suggestions`

```json
{ "proFormaId": 51, "raison": "Livraison la plus rapide" }
```

Le rôle (ACHAT, FINANCE, DEMANDEUR) vient du jeton. Le frontend ouvre la fenêtre « raison » **après** le clic sur le bouton, pas avant.

### 6.7 Choix final (lance le bon de commande)

`POST /demandes-achat/140/choix` · `If-Match: 4` · `Idempotency-Key: 3f2c…`

```json
{ "proFormaId": 52, "raison": "Moins cher, délai acceptable", "critereAide": "PRIX" }
```

`201` → le bon de commande créé (`BonCommande`). Engagement ferme : plus de retour possible.

### 6.8 Réception : étape 1, simulation

`POST /bons-commande/85/receptions/controle`

```json
{
  "lignes": [
    { "ligneBcId": 11, "quantiteRecue": 10, "quantiteDefectueuse": 0 },
    { "ligneBcId": 12, "quantiteRecue": 4,  "quantiteDefectueuse": 1 }
  ]
}
```

Réponse :

```json
{
  "aDesEcarts": true,
  "ecarts": [ { "ligneBcId": 12, "designation": "Souris", "manquant": 6, "defectueux": 1, "enTrop": 0 } ],
  "bonRetourPropose": true,
  "brouillonEmail": {
    "destinataire": "commercial@bureauplus.mg",
    "objet": "BC-0085 : écarts constatés à la réception",
    "message": "Bonjour,\n\nÀ la réception du bon de commande BC-0085, nous constatons…"
  }
}
```

- `manquant` = reste à livrer après cette réception. `enTrop` = quantité reçue au-delà du reste à livrer. `defectueux` est inclus dans `quantiteRecue`.
- Si `aDesEcarts` est `false`, le frontend valide directement (étape 2 sans email).

### 6.9 Réception : étape 2, validation

`POST /bons-commande/85/receptions` · `Idempotency-Key: …`

```json
{
  "lignes": [
    { "ligneBcId": 11, "quantiteRecue": 10, "quantiteDefectueuse": 0 },
    { "ligneBcId": 12, "quantiteRecue": 4,  "quantiteDefectueuse": 1 }
  ],
  "creerBonRetour": true,
  "email": { "objet": "BC-0085 : écarts constatés à la réception", "message": "Bonjour, …" }
}
```

Sans `email` alors qu'il y a des écarts : `422 EMAIL_OBLIGATOIRE`. Effets côté serveur : seules les quantités **bonnes** entrent en stock, le reste à livrer est mis à jour, le bon de retour est créé, l'email est envoyé et tracé.

### 6.10 Facture : simulation puis enregistrement

`POST /factures/controle` et `POST /factures` ont le même corps :

```json
{
  "bonCommandeId": 85,
  "numeroFournisseur": "F-2026-118",
  "dateFacture": "2026-12-06",
  "dateEcheance": "2027-01-05",
  "lignes": [
    { "ligneBcId": 11, "quantiteFacturee": 10, "prixUnitaireHt": 4500 },
    { "ligneBcId": 12, "quantiteFacturee": 10, "prixUnitaireHt": 3500 }
  ],
  "email": { "objet": "Facture F-2026-118 : non-conformité", "message": "…" }
}
```

(`email` n'est utilisé que sur `POST /factures`, et il y est **obligatoire** si la facture est non conforme.)

Réponse de `/controle` :

```json
{
  "conforme": false,
  "totalHt": 80000, "tva": 16000, "totalTtc": 96000,
  "lignes": [
    { "ligneBcId": 12, "designation": "Souris", "quantiteFacturee": 10, "quantiteRecue": 4, "ecart": 6, "prixUnitaireHt": 3500, "totalHt": 35000, "conforme": false }
  ],
  "brouillonEmail": { "destinataire": "compta@bureauplus.mg", "objet": "…", "message": "…" }
}
```

Une facture non conforme est **enregistrée** mais passe en `BLOQUEE` : non valide, non payable (`POST …/paiement` → `409 FACTURE_BLOQUEE`).

---

## 7. Règles métier appliquées par le backend

Le frontend ne les recalcule pas ; il affiche ce que l'API renvoie.

| N° | Règle |
|---|---|
| R1 | Un rejet exige un motif ; motif et historique de chaque décision sont conservés. |
| R2 | `circuitDecision` = `FINANCE` si `montantEstime ≤ seuilDecisionDg`, sinon `DG`. Seul ce rôle peut appeler `/choix`. |
| R3 | Clôture des pro-formas impossible sous `nbMinProFormas` (3). |
| R4 | Suggestion et choix exigent une **raison**. |
| R5 | La suggestion du système n'est visible que par le DG. |
| R6 | Une fois le BC lancé, on ne peut plus se désengager. |
| R7 | Une réception validée augmente le stock **une seule fois**, avec les quantités bonnes seulement. |
| R8 | Manquants et défectueux restent « à livrer » ; un excédent ou un défectueux peut donner un bon de retour. |
| R9 | La facture n'est **jamais** créée automatiquement : elle est saisie à réception de celle du fournisseur. |
| R10 | Facture : une ligne avec `quantiteFacturee > quantiteRecue` bloque la facture, recalculé à chaque réception ou correction. |
| R11 | Toute action sensible est autorisée, horodatée et auditée (`historique`). |
| R12 | Chaque mouvement garde un lien vers son document d'origine. |

---

## 8. Codes d'erreur

| `code` | HTTP | Signification | Réaction frontend |
|---|---|---|---|
| `DROIT_INSUFFISANT` | 403 | Rôle non autorisé | Message, retour au tableau de bord |
| `STATUT_INVALIDE` | 409 | Le statut ne permet plus l'action | Recharger la fiche |
| `CONFLIT_VERSION` | 409 | Quelqu'un a agi avant | Recharger la fiche et prévenir |
| `MOTIF_OBLIGATOIRE` | 422 | Rejet sans motif | Surligner le champ |
| `RAISON_OBLIGATOIRE` | 422 | Suggestion/choix sans raison | Surligner le champ |
| `PROFORMAS_INSUFFISANTS` | 422 | Moins de 3 pro-formas | Garder « Valider » désactivé |
| `QUANTITE_INVALIDE` | 422 | Quantité négative, incohérente ou défectueux > reçu | Message sur la ligne |
| `EMAIL_OBLIGATOIRE` | 422 | Écarts ou non-conformité sans email | Rouvrir la fenêtre d'email |
| `FACTURE_BLOQUEE` | 409 | Paiement d'une facture bloquée | Message explicatif |
| `VALIDATION` | 422 | Autres erreurs de champs (voir `erreurs[]`) | Afficher sous chaque champ |

---

## 9. Parcours complet « du besoin au paiement »

| # | Qui | Écran | Appel |
|---|---|---|---|
| 1 | DEMANDEUR | Nouvelle demande | `POST /demandes-achat` |
| 2 | SUPERIEUR | Fiche de la demande | `POST …/approbation` ou `POST …/rejet` |
| 3 | ACHAT | Fiche de la demande | `POST …/verification-stock` |
| 4 | ACHAT | Comparaison (pro-formas) | `POST …/pro-formas` (×3 ou plus), puis `POST …/cloture-pro-formas` |
| 5 | ACHAT, FINANCE, DEMANDEUR | Comparaison (choix) | `GET …/comparaison`, `POST …/suggestions` |
| 6 | FINANCE (≤ seuil) ou DG (> seuil) | Comparaison (choix) | `GET …/suggestion-systeme` (DG), `POST …/choix` |
| 7 | RECEPTIONNAIRE | Fiche de réception | `POST …/receptions/controle`, puis `POST …/receptions` |
| 8 | FINANCE | Nouvelle facture | `POST /factures/controle`, puis `POST /factures` |
| 9 | FINANCE | Fiche de la facture | `POST …/correction`, `POST …/relance` si bloquée ; `POST …/paiement` si valide |
| 10 | DEMANDEUR, ACHAT | Fiche du BC | `POST /bons-commande/{id}/reclamations` en cas de problème |

---

## 10. Points à confirmer avec le métier

| # | Question | Hypothèse retenue dans ce contrat |
|---|---|---|
| 1 | Sur quel montant s'applique le seuil de 100 000 Ar ? | Le **montant estimé** de la demande (comme dans la maquette). Alternative : le total du pro-forma choisi. |
| 2 | Le stock se vérifie-t-il ligne par ligne ? | **Oui** : les lignes en stock sont distribuées, les autres partent en pro-forma. Alternative : décision pour toute la demande. |
| 3 | Nombre minimum de pro-formas | **3 au minimum** (valeur de `nbMinProFormas`, modifiable sans changer l'API). |
| 4 | Un pro-forma peut-il ne couvrir que certaines lignes ? | **Oui** (lignes de pro-forma liées aux lignes de la demande). |
| 5 | Le fournisseur d'un pro-forma | Choisi dans le référentiel (`fournisseurId`), plus de texte libre. |
| 6 | Taux de TVA | 20 %, dans `/parametres`. |