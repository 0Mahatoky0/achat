# comportement :
pas de qpc tu va devenire une expere dans les api dans le developement logiciel. 
Specialiste communication bakend frontend springboot , vuejs typescript  .

# Objectif :
- Creer les record a retourner/recevoir dans le frontend pour les differents endpoints necessaires . 
- - Creer les interfaces (typescirpt) a retourner/recevoir  dans le frontend pour les differents endpoints necessaires . 

# le projet en question :
# Module Achat — Processus métier

> Documentation destinée à toute personne découvrant le processus d'achat de l'entreprise. Elle explique **pourquoi** le module existe, **qui** intervient, **quelles étapes** sont suivies et **quelles règles** s'appliquent.

---

## Sommaire

1. [Contexte et besoin logiciel](#1-contexte-et-besoin-logiciel)
2. [Glossaire](#2-glossaire)
3. [Acteurs et rôles](#3-acteurs-et-rôles)
4. [Vue d'ensemble du flux d'achat](#4-vue-densemble-du-flux-dachat)
5. [Étapes détaillées](#5-étapes-détaillées)
6. [Contrôles et réclamations](#6-contrôles-et-réclamations)
7. [Règles de gestion (récapitulatif)](#7-règles-de-gestion-récapitulatif)
8. [Exemple chiffré](#8-exemple-chiffré)
9. [Aperçu du flux Vente](#9-aperçu-du-flux-vente)

---

## 1. Contexte et besoin logiciel

| Élément | Description |
|---|---|
| **Problème** | Les achats sont gérés dans des fichiers Excel et des emails dispersés : doublons, erreurs et absence de traçabilité. |
| **Objectif** | Centraliser les documents et relier chaque mouvement (stock, facture, paiement) à son origine. |
| **Exigence** | Toute action sensible doit être **autorisée, horodatée et auditée**. |
| **Critère d'acceptation** | Une réception validée augmente le stock **une seule fois**. |

---

## 2. Glossaire

| Sigle / terme | Signification | Rôle dans le processus |
|---|---|---|
| **DA** | Demande d'Achat | Expression formelle du besoin par un utilisateur. |
| **Pro-forma** | Devis fournisseur | Aperçu de la future facture, utilisé pour comparer les offres. |
| **BC** | Bon de Commande | Engagement ferme envers le fournisseur. Une fois lancé, on ne peut plus se désengager. |
| **BL** | Bon de Livraison | Document remis par le livreur à la livraison. |
| **BR** | Bon de Réception | Document interne qui constate ce qui a été réellement reçu. |
| **Bon de Retour** | Retour de marchandise | Document établi sur une réception pour renvoyer au fournisseur des articles défectueux ou reçus en trop. Il a un impact financier. |
| **RAL** | Reste À Livrer | Quantité commandée mais pas encore reçue. |
| **Magasin** | Stock interne | Lieu où l'on vérifie si l'article existe déjà. |
| **DG** | Direction Générale | Médiateur et décideur final. |

> Règle de cohérence attendue : **BL = BR**, en qualité et en quantité.

---

## 3. Acteurs et rôles

| Acteur | Rôle |
|---|---|
| **Demandeur / utilisateur du service** | Exprime le besoin (quoi, combien, pourquoi, pour quand, quel centre de coût). Sélectionne aussi une offre, en fonction du délai dans lequel il en a besoin. |
| **Supérieur hiérarchique** | Valide la DA, en général sur le montant. |
| **Service Achat (acheteur)** | Rôle unique côté achat. Vérifie d'abord le stock (magasin), puis consulte les fournisseurs, collecte et saisit les pro-forma, compare prix, délais, qualité et conditions, puis suggère l'offre qu'il juge la meilleure (avec la raison). Peut aussi demander des matières premières. |
| **Service Production** | Peut demander des matières premières. |
| **Finance** | Confirme la disponibilité budgétaire avant tout engagement, selon la politique de l'entreprise. Elle gère seule les achats **jusqu'à 100 000 Ar inclus**. |
| **Direction Générale (DG)** | Médiateur : arbitre entre demandeur et finance, valide en dernier et lance le BC. Seul à voir la suggestion du système, qu'il utilise comme outil d'aide à la décision (voir 5.4). Il doit **obligatoirement** faire le choix pour un achat **supérieur à 100 000 Ar**. |
| **Fournisseur** | Fournit les pro-forma, livre la marchandise et émet la facture. |

**Circuit de validation :** Demandeur → Chef hiérarchique → Service Achat → Direction Générale.
Chacun valide à son niveau. L'approbation finale dépend du montant : **Finance seule** jusqu'à 100 000 Ar inclus, **DG** au-delà (voir [5.5](#55-approbation-selon-le-montant)).

---

## 4. Vue d'ensemble du flux d'achat

```mermaid
flowchart TD
    A[DA : expression du besoin] --> B{Article disponible<br/>en stock ?}
    B -- Oui --> C[Distribution à l'utilisateur<br/>La demande est terminée]
    B -- Non --> D[Consultation d'au moins 3 fournisseurs]
    D --> E[Saisie des pro-forma]
    E --> F[Comparaison : prix, délais, paiement, KPI]
    F --> F1[Suggestions motivées<br/>Achat : ce qu'il juge le meilleur<br/>Finance : ce qu'elle peut supporter<br/>Demandeur : le délai dont il a besoin]
    F1 --> G{Montant de l'achat<br/>inférieur ou égal à 100 000 Ar ?}
    G -- Oui --> H[Approbation de la Finance seule]
    G -- Non --> I[Choix obligatoire du DG<br/>aide : suggestion du système<br/>visible par le DG seul]
    H --> J[Bon de Commande lancé<br/>engagement ferme]
    I --> J
    J --> K[Livraison : BL du livreur]
    K --> L[Réception : BR<br/>contrôle BL = BR]
    L --> M[Mise à jour du stock<br/>une seule fois]
    L --> N{Écart ou problème ?}
    N -- Oui --> O[Réclamation par email]
    N -->|Défectueux ou reçu en trop| T[Bon de Retour<br/>établi sur la réception]
    L --> P[Facture saisie]
    P --> Q{Facture conforme<br/>à la réception ?}
    Q -- Non --> R[Facture bloquée]
    Q -- Oui --> S[Organisation du paiement]
```

---

## 5. Étapes détaillées

### 5.1 La Demande d'Achat (DA)

Le **demandeur** saisit :

- le **besoin** et sa **justification** (pourquoi on en a besoin) ;
- la **quantité** ;
- la **date souhaitée** ;
- le **centre de coût**.

La DA est ensuite **soumise**, puis **approuvée ou rejetée**. Le **motif** et l'**historique** de la décision sont conservés.

### 5.2 Vérification du stock

Le **Service Achat** vérifie d'abord si l'article existe dans le stock (magasin).

- **Disponible** → la demande est terminée. On distribue l'article à l'utilisateur.
- **Indisponible** (exemples : stylo, farine) → on lance la consultation des fournisseurs.

> Cas des **matières premières** : le service Achat et le service Production peuvent tous deux en demander.

### 5.3 Consultation des fournisseurs et pro-forma

- Le service Achat consulte **au minimum 3 fournisseurs**.
- Il **saisit les pro-forma** dans le système.
- Le système affiche la **comparaison** des offres (prix, délais, KPI). Il propose aussi une suggestion, mais celle-ci est **réservée au DG** (voir 5.4).
- Le pro-forma est un aperçu de la future facture (devis).

### 5.4 Comparaison et aide à la décision

À chaque choix, le système doit suggérer des **KPI** et afficher les écarts entre fournisseurs :

- différence de **prix** (unitaire et **total en fonction de la quantité**) ;
- différence de **délai de livraison** ;
- différence de **délai de paiement** ;
- avantages de chaque offre.

**Critères de priorité à arbitrer :** argent disponible, prix, délai de livraison.

**Principe : chaque suggestion ou choix doit être motivé.** Lorsqu'un intervenant suggère ou sélectionne un fournisseur, il doit **indiquer la raison de son choix** (prix, délai, condition de paiement, qualité, capacité financière...). Cette raison est enregistrée dans le système et reste consultable avec l'historique de la décision.

**Qui suggère ou décide quoi :**

| Intervenant | Position |
|---|---|
| **Service Achat** | **Suggère** l'offre qu'il juge la meilleure après comparaison. |
| **Finance** | **Suggère** les offres que l'entreprise peut **supporter** financièrement (budget, trésorerie, délai de paiement). |
| **Demandeur** | **Sélectionne** aussi une offre, en fonction du **délai** dans lequel il souhaite être livré (date souhaitée saisie dans la DA). |
| **Direction Générale** | Médiateur. Même si la Finance dit « pas d'argent » ou si le demandeur dit « c'est urgent », c'est le DG qui tranche. |

**Suggestion du système : outil d'aide à la décision du DG**

Le système peut proposer une suggestion, mais uniquement comme **outil d'aide pour faciliter la décision du DG** :

- **Seul le DG la voit.** Le Service Achat, la Finance et le demandeur ne voient pas la suggestion du système, afin qu'elle n'influence pas directement leurs propres choix.
- **Le critère n'est pas défini à l'avance.** Le DG choisit le critère **au moment de la décision**, une fois que les parties ont donné leurs suggestions. Les critères possibles sont :
  - le **prix** ;
  - le **délai de livraison** ;
  - le **délai de paiement**.
- **Elle n'impose rien.** C'est une aide : le DG reste libre de son choix.

**Règles fixées pour faciliter le choix :**

Des règles prédéfinies permettent de départager les offres plus facilement. Exemples :

- Même prix → on privilégie le fournisseur qui livre le premier.
- Même prix et mêmes conditions de livraison ou de retard → on départage sur les conditions de paiement.

**Exemple d'arbitrage** (illustration : un écart de prix d'environ 2 % entre deux offres ; ce pourcentage est un simple exemple, pas un seuil ni une règle) :

| Offre | Prix | Livraison | Paiement |
|---|---|---|---|
| **1** | Le moins cher | Demain | Payé sur place, immédiatement |
| **2** | Légèrement plus cher | Dans une semaine | À 60 jours |

Le choix dépend donc de ce qui compte le plus : trésorerie (offre 2) ou rapidité (offre 1).

### 5.5 Approbation selon le montant

Le niveau d'approbation requis dépend du **montant total** de l'achat :

| Montant de l'achat | Approbation nécessaire |
|---|---|
| **Inférieur ou égal à 100 000 Ar** (y compris un montant exactement égal à 100 000 Ar) | **Finance seule**. La Finance gère le choix, sans passer par le DG. |
| **Supérieur à 100 000 Ar** | **Direction Générale (DG)** : le DG doit obligatoirement faire le choix. |

- Le supérieur hiérarchique valide d'abord la DA, en général sur le montant.
- Le DG reste le médiateur en cas de désaccord entre le demandeur et la Finance.
- Le motif et l'historique de chaque approbation ou rejet sont conservés.

### 5.6 Vérification budgétaire (Finance)

La Finance **confirme la disponibilité budgétaire avant tout engagement**, selon la politique de l'entreprise. Jusqu'à 100 000 Ar inclus, la Finance gère seule le choix ; au-delà, sa vérification précède le choix obligatoire du DG.

### 5.7 Le Bon de Commande (BC)

Quand le **DG valide**, le BC est lancé et envoyé au fournisseur.

> ⚠️ **Point de non-retour :** une fois le BC lancé, l'entreprise ne peut plus se désengager.

### 5.8 Livraison et réception

1. Le livreur remet le **BL** (Bon de Livraison).
2. L'entreprise établit le **BR** (Bon de Réception) à partir de ce qu'elle a réellement reçu.
3. On vérifie que **BL = BR**, en **qualité** et en **quantité**.
4. Si des articles manquent, on calcule le **RAL** (Reste À Livrer).
5. Quand la réception est **validée**, le **stock augmente une seule fois**.

### 5.9 Bon de Retour

Le Bon de Retour fait partie du module Achat, car un achat a un **impact financier** : de l'argent est engagé en compte, et chaque retour doit donc être enregistré et tracé.

Il est établi **sur la réception** concernée, dans deux cas principaux :

- un ou plusieurs **articles défectueux** ;
- des **articles reçus en trop** (quantité reçue supérieure à la quantité commandée).

Comme les autres actions sensibles, le Bon de Retour est **autorisé, horodaté et audité**, et il reste relié à sa réception et à sa commande d'origine.

### 5.10 Facture

- Une fois le produit accepté, on **saisit la facture**.
- Chaque ligne de facture est rapprochée de la réception correspondante (voir section 6).

### 5.11 Paiement

- Une fois la facture validée, on **organise le paiement** selon les délais convenus (immédiat, 60 jours, etc.).

---

## 6. Contrôles et réclamations

### 6.1 Contrôle commande / réception / facture

Le système rapproche trois éléments :

```
Commandé  −  Reçu  =  Reste à livrer (RAL)
Facturé   ≤  Reçu  (sinon, la facture est bloquée)
```

Le système connaît la **réception** et ses **lignes de réception**, ce qui permet de savoir exactement ce qui est arrivé.

**Exemple 1 : quantité facturée supérieure à la quantité reçue**
On voulait 10 articles, le fournisseur en a envoyé 5 mais a facturé 10. → La facture est **bloquée**.

**Exemple 2 : article non reçu mais facturé**
On commande des **souris** et des **clés USB**. Seules les clés USB arrivent, mais la facture inclut aussi les souris. → La facture entre dans le système mais est **bloquée** : elle ne peut pas être payée tant que les souris ne sont pas reçues.

### 6.2 Réclamation fournisseur

Exemple : on reçoit deux souris et aucune ne fonctionne. Le demandeur peut **réclamer directement depuis la commande** :

1. Le formulaire est **prérempli** (commande, réception, lignes concernées).
2. Le demandeur indique **ce qui n'a pas fonctionné**.
3. Il choisit le **type de réclamation** :
   - détérioration ;
   - mauvaise qualité ;
   - autre.
4. La réclamation est **envoyée par email** au fournisseur, et reste tracée dans le système.

---

## 7. Règles de gestion (récapitulatif)

| N° | Règle |
|---|---|
| R1 | Toute DA contient besoin, quantité, date souhaitée, centre de coût et justification. |
| R2 | On vérifie le stock avant tout achat. Si l'article est disponible, on le distribue. |
| R3 | Un minimum de **3 fournisseurs** doit être consulté. |
| R4 | Le système affiche les KPI et écarts (prix total, délai de livraison, délai de paiement). |
| R5 | Seuil d'approbation : si le montant est **inférieur ou égal à 100 000 Ar**, la **Finance** gère seule le choix ; s'il est **supérieur**, le **DG** doit obligatoirement faire le choix. |
| R6 | La Finance confirme le budget avant tout engagement. |
| R7 | Le **DG** est le médiateur et valide en dernier (il fait obligatoirement le choix au-dessus de 100 000 Ar). |
| R8 | Le **BC** lancé est un **engagement ferme**. |
| R9 | **BL = BR** (qualité et quantité) à la réception. |
| R10 | Une réception validée augmente le stock **une seule fois**. |
| R11 | Une facture dépassant la quantité reçue est **bloquée** et ne peut pas être payée. |
| R12 | Toute action sensible est **autorisée, horodatée et auditée**. |
| R13 | Le motif et l'historique de chaque approbation ou rejet sont **conservés**. |
| R14 | Chaque mouvement est relié à son **document d'origine** (traçabilité). |
| R15 | Toute suggestion ou sélection de fournisseur (Achat, Finance, Demandeur) doit être accompagnée de la **raison du choix**, enregistrée et auditable. |
| R16 | Tout retour de marchandise (articles défectueux ou reçus en trop) passe par un **Bon de Retour** établi sur la réception, car il a un impact financier. |
| R17 | La suggestion du système est un **outil d'aide réservé au DG** : lui seul la voit. Il choisit le critère (prix, délai de livraison, délai de paiement) **au moment de la décision**, après les suggestions des parties. Des règles prédéfinies facilitent le départage des offres. |

---

## 8. Exemple chiffré

Besoin : **100 unités** d'un article.

| Offre | Prix unitaire | Total | Délai |
|---|---|---|---|
| Fournisseur A | 10 000 Ar | 1 000 000 Ar | Court |
| Fournisseur B | 9 500 Ar | 950 000 Ar | Plus long |

- **Différence de prix total : 50 000 Ar** (5 %) en faveur de B.
- Le système affiche cet écart ainsi que les écarts de délai de livraison et de délai de paiement.
- Le demandeur, la Finance et le DG arbitrent entre **économie** et **rapidité**.

---

## 9. Aperçu du flux Vente

Pour mémoire, le flux de vente suit cet enchaînement :

```
Devis → Commande → Réservation → Livraison → Facture → Encaissement
```

# User Flow — Module Achat

> Parcours des utilisateurs dans le module Achat, rôle par rôle. Ce document complète **module-achat.md** (processus métier) : il décrit **ce que chaque utilisateur fait dans l'application**, dans quel ordre, et ce qui se passe ensuite.

---

## Sommaire

1. [Rôles et responsabilités](#1-rôles-et-responsabilités)
2. [Parcours global (vue d'ensemble)](#2-parcours-global-vue-densemble)
3. [Parcours par rôle](#3-parcours-par-rôle)
4. [Parcours transverses](#4-parcours-transverses)
5. [Notifications](#5-notifications)
6. [Règles qui s'appliquent à tous les parcours](#6-règles-qui-sappliquent-à-tous-les-parcours)

---

## 1. Rôles et responsabilités

| Rôle | Ce qu'il fait dans le module |
|---|---|
| **Demandeur** | Saisit la DA, sélectionne une offre selon le délai dont il a besoin, suit sa commande, fait des réclamations. |
| **Supérieur hiérarchique** | Valide ou rejette la DA (motif obligatoire). |
| **Service Achat** | Vérifie le stock, consulte au moins 3 fournisseurs, saisit les pro-forma, suggère une offre (avec la raison). |
| **Finance** | Confirme le budget, suggère ce que l'entreprise peut supporter, gère seule le choix jusqu'à 100 000 Ar inclus, traite la facture et le paiement. |
| **Direction Générale (DG)** | Fait obligatoirement le choix au-dessus de 100 000 Ar, lance le BC. Seul à voir la suggestion du système (outil d'aide à la décision). |
| **Réceptionnaire (magasin)** | Réceptionne la marchandise, établit le BR, et le Bon de Retour si besoin. *(rôle à confirmer)* |
| **Fournisseur** (externe) | Envoie les pro-forma, livre la marchandise avec un BL, émet la facture. |

---

## 2. Parcours global (vue d'ensemble)

```mermaid
sequenceDiagram
    actor D as Demandeur
    actor H as Supérieur hiérarchique
    actor A as Service Achat
    actor F as Finance
    actor G as DG
    actor R as Réceptionnaire
    participant S as Fournisseurs

    D->>H: Soumet la DA
    H-->>D: Approuve ou rejette (motif)
    H->>A: DA approuvée
    A->>A: Vérifie le stock
    alt Article en stock
        A-->>D: Distribue l'article, fin de la demande
    else Article absent
        A->>S: Consulte au moins 3 fournisseurs
        S-->>A: Envoient les pro-forma
        A->>A: Saisit les pro-forma, le système compare les offres
        A-->>F: Suggestion de l'Achat + raison
        F-->>G: Suggestion de la Finance + raison
        D-->>G: Sélection du demandeur (délai) + raison
        alt Montant inférieur ou égal à 100 000 Ar
            F->>F: Fait le choix
        else Montant supérieur à 100 000 Ar
            G->>G: Choisit un critère, consulte la suggestion du système (DG seul), puis fait obligatoirement le choix
        end
        G->>S: Lance le BC (engagement ferme)
        S->>R: Livre la marchandise avec le BL
        R->>R: Établit le BR et contrôle BL = BR
        R-->>A: Stock mis à jour une seule fois
        S->>F: Envoie la facture
        F->>F: Rapproche facture et réception
        F->>S: Organise le paiement
    end
```

---

## 3. Parcours par rôle

### 3.1 Demandeur

```mermaid
flowchart TD
    A([Connexion]) --> B[Créer une DA]
    B --> C["Saisir : besoin, quantité,<br/>date souhaitée, centre de coût,<br/>justification"]
    C --> D[Soumettre la DA]
    D --> E{Décision du<br/>supérieur}
    E -- Rejetée --> F[Consulter le motif<br/>de rejet]
    F --> G{Corriger<br/>et resoumettre ?}
    G -- Oui --> C
    G -- Non --> Z1([Fin])
    E -- Approuvée --> H[Suivre la DA]
    H --> I{Article en stock ?}
    I -- Oui --> J[Recevoir l'article<br/>distribué]
    J --> Z2([Fin])
    I -- Non --> K["Sélectionner une offre<br/>selon le délai souhaité<br/>et indiquer la raison"]
    K --> L[Suivre la commande<br/>et le reste à livrer]
    L --> M{Problème sur la<br/>marchandise reçue ?}
    M -- Non --> Z3([Fin])
    M -- Oui --> N[Faire une réclamation<br/>depuis la commande]
```

**Actions clés**

| Étape | Action | Résultat |
|---|---|---|
| Création | Remplir la DA (besoin, quantité, date souhaitée, centre de coût, justification) | DA créée |
| Soumission | Envoyer la DA | Notification au supérieur hiérarchique |
| Sélection | Choisir une offre selon le délai dont il a besoin, en indiquant la raison | Choix enregistré avec sa raison |
| Réclamation | Voir la section [4.2](#42-réclamation-fournisseur) | Email envoyé au fournisseur |

---

### 3.2 Supérieur hiérarchique

```mermaid
flowchart TD
    A([Notification : nouvelle DA]) --> B[Ouvrir la DA]
    B --> C[Examiner besoin,<br/>quantité, montant, justification]
    C --> D{Décision}
    D -- Approuver --> E[Enregistrer l'approbation<br/>horodatée]
    D -- Rejeter --> F[Saisir le motif<br/>du rejet]
    E --> G([DA transmise au Service Achat])
    F --> H([DA retournée au demandeur])
```

**Règle :** le motif et l'historique de chaque décision sont conservés.

---

### 3.3 Service Achat

```mermaid
flowchart TD
    A([DA approuvée reçue]) --> B[Vérifier le stock<br/>du magasin]
    B --> C{Article disponible ?}
    C -- Oui --> D[Distribuer à l'utilisateur]
    D --> Z1([Demande terminée])
    C -- Non --> E[Consulter au moins<br/>3 fournisseurs]
    E --> F[Saisir les pro-forma<br/>dans le système]
    F --> G["Consulter la comparaison :<br/>prix total, délais de livraison<br/>et de paiement, KPI"]
    G --> I[Suggérer l'offre jugée<br/>la meilleure + saisir la raison]
    I --> J([Transmission pour choix])
    J --> K[Suivre la commande<br/>et le reste à livrer]
    K --> L[Traiter les réclamations<br/>et retours avec le fournisseur]
```

**Cas particulier :** le Service Achat et le Service Production peuvent demander des **matières premières**.

---

### 3.4 Finance

```mermaid
flowchart TD
    A([Offre à examiner]) --> B[Vérifier la disponibilité<br/>budgétaire]
    B --> C[Suggérer les offres que<br/>l'entreprise peut supporter<br/>+ saisir la raison]
    C --> D{Montant de l'achat}
    D -- "Inférieur ou égal<br/>à 100 000 Ar" --> E[Faire le choix<br/>de l'offre]
    E --> F([BC lancé])
    D -- "Supérieur à 100 000 Ar" --> G([Transmission au DG<br/>pour le choix])
    F --> H[Saisir la facture<br/>après acceptation du produit]
    H --> I{Facture conforme<br/>à la réception ?}
    I -- Non --> J[Facture bloquée]
    J --> K([Attente de régularisation])
    I -- Oui --> L[Organiser le paiement<br/>selon les délais convenus]
    L --> M([Fin])
```

---

### 3.5 Direction Générale (DG)

```mermaid
flowchart TD
    E([Achat supérieur<br/>à 100 000 Ar]) --> F["Consulter : suggestions de l'Achat,<br/>de la Finance et du demandeur,<br/>avec les raisons"]
    F --> G[Consulter les écarts : prix total,<br/>délais de livraison et de paiement]
    G --> K{Utiliser l'aide<br/>du système ?}
    K -- Oui --> L{{"Choisir le critère :<br/>Prix, Délai de livraison<br/>ou Délai de paiement"}}
    L --> M[Voir la suggestion<br/>du système<br/>visible par le DG seul]
    M --> H[Faire le choix<br/>obligatoire]
    K -- Non --> H
    H --> I[Valider]
    I --> J([BC lancé<br/>engagement ferme])
```

**Points importants**

- La suggestion du système est un **outil d'aide à la décision**, **visible par le DG seul**. Les autres rôles ne la voient pas, pour qu'elle n'influence pas leurs choix.
- Le DG choisit le critère **au moment de la décision**, après les suggestions des parties, et non à l'avance.
- Le DG est le médiateur : même si la Finance dit « pas d'argent » ou si le demandeur dit « c'est urgent », c'est lui qui tranche.
- Une fois le BC lancé, on ne peut plus se désengager.

---

### 3.6 Réceptionnaire (magasin)

```mermaid
flowchart TD
    A([Livraison du fournisseur]) --> B[Recevoir le BL<br/>donné par le livreur]
    B --> C[Ouvrir la commande<br/>et ses lignes de réception]
    C --> D[Contrôler la marchandise :<br/>qualité et quantité]
    D --> E{BL = BR ?}
    E -- Oui --> F[Valider la réception]
    F --> G([Stock augmenté<br/>une seule fois])
    E -- Non --> H{Nature de l'écart}
    H -- Quantité manquante --> I[Reste à livrer<br/>mis à jour]
    H -- "Défectueux ou reçu en trop" --> J[Établir un Bon de Retour<br/>sur la réception]
    I --> K[Valider la partie reçue]
    J --> K
    K --> G
```

---

## 4. Parcours transverses

### 4.1 Facture bloquée

```mermaid
flowchart TD
    A([Facture saisie]) --> B["Rapprochement :<br/>commandé, reçu, facturé"]
    B --> C{Quantité facturée<br/>supérieure à la reçue ?}
    C -- Non --> D[Facture validée]
    D --> E([Paiement organisé])
    C -- Oui --> F[Facture bloquée<br/>paiement impossible]
    F --> G{Régularisation}
    G -- "Marchandise reçue<br/>ensuite" --> B
    G -- "Facture corrigée<br/>par le fournisseur" --> B
```

**Exemple :** on commande des souris et des clés USB. Les clés USB arrivent, pas les souris, mais la facture inclut les souris. La facture entre dans le système mais reste bloquée.

### 4.2 Réclamation fournisseur

```mermaid
flowchart TD
    A([Demandeur sur<br/>la commande]) --> B[Cliquer sur Réclamer]
    B --> C[Formulaire prérempli<br/>commande, réception, lignes]
    C --> D[Décrire ce qui n'a<br/>pas fonctionné]
    D --> E{Type de réclamation}
    E --> F[Détérioration]
    E --> G[Mauvaise qualité]
    E --> H[Autre]
    F --> I[Envoyer par email<br/>au fournisseur]
    G --> I
    H --> I
    I --> J([Réclamation tracée<br/>dans le système])
```

### 4.3 Bon de Retour

```mermaid
flowchart TD
    A([Réception concernée]) --> B{Motif du retour}
    B --> C[Articles défectueux]
    B --> D[Articles reçus en trop]
    C --> E[Établir le Bon de Retour<br/>sur la réception]
    D --> E
    E --> F[Autorisation, horodatage<br/>et audit]
    F --> G([Retour tracé :<br/>impact financier enregistré])
```

---

## 5. Notifications

| Événement | Destinataire |
|---|---|
| DA soumise | Supérieur hiérarchique |
| DA approuvée | Demandeur, Service Achat |
| DA rejetée (avec motif) | Demandeur |
| Article disponible en stock | Demandeur |
| Pro-forma saisis et comparaison disponible | Finance, DG |
| Choix effectué | Demandeur, Service Achat |
| BC lancé | Service Achat, Demandeur, Réceptionnaire |
| Réception validée | Service Achat, Demandeur, Finance |
| Facture bloquée | Finance, Service Achat |
| Réclamation envoyée | Service Achat |
| Bon de Retour établi | Service Achat, Finance |

---

## 6. Règles qui s'appliquent à tous les parcours

| N° | Règle |
|---|---|
| U1 | Toute action sensible est **autorisée, horodatée et auditée**. |
| U2 | Chaque suggestion ou sélection de fournisseur est accompagnée de la **raison du choix**. |
| U3 | Le motif et l'historique de chaque approbation ou rejet sont **conservés**. |
| U4 | Montant **inférieur ou égal à 100 000 Ar** : la Finance gère seule le choix. Au-dessus : le DG fait obligatoirement le choix. |
| U5 | Une fois le **BC** lancé, on ne peut plus se désengager. |
| U6 | Une réception validée augmente le stock **une seule fois**. |
| U7 | Une facture dont la quantité dépasse la quantité reçue est **bloquée** et ne peut pas être payée. |
| U8 | La suggestion du système est un **outil d'aide réservé au DG**. Il choisit le critère (prix, délai de livraison, délai de paiement) au moment de la décision ; elle n'impose rien et n'est visible par aucun autre rôle. |
| U9 | Chaque mouvement est relié à son **document d'origine** (traçabilité). |

# maquete
<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>ERP – Module Achat (maquette interactive)</title>
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<style>
:root{--bg:#f6f7f9;--card:#fff;--line:#e3e6eb;--tx:#1d2330;--mut:#6b7385;--ac:#2f55d4;--acs:#eaefff;--ok:#1f7a4d;--oks:#e6f4ec;--wa:#9a5b00;--was:#fdf1dc;--er:#b3261e;--ers:#fde8e6;--in:#3b4660;--ins:#eceff5;--bt:#fff;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#13161c;--card:#1b1f27;--line:#2b313d;--tx:#e8ebf1;--mut:#98a1b3;--ac:#7c9bff;--acs:#222c4d;--ok:#6fd1a0;--oks:#163024;--wa:#f0be6b;--was:#3a2d14;--er:#ff8b82;--ers:#3a1b19;--in:#b6c0d6;--ins:#262c38;--bt:#0e1220;color-scheme:dark}}
:root[data-theme="dark"]{--bg:#13161c;--card:#1b1f27;--line:#2b313d;--tx:#e8ebf1;--mut:#98a1b3;--ac:#7c9bff;--acs:#222c4d;--ok:#6fd1a0;--oks:#163024;--wa:#f0be6b;--was:#3a2d14;--er:#ff8b82;--ers:#3a1b19;--in:#b6c0d6;--ins:#262c38;--bt:#0e1220;color-scheme:dark}
*{box-sizing:border-box}html{scroll-padding-top:env(safe-area-inset-top,0px)}
body{margin:0;background:var(--bg);color:var(--tx);font:14px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.app{display:grid;grid-template-columns:230px 1fr;min-height:100vh}
aside{background:var(--card);border-right:1px solid var(--line);padding:16px 12px;position:sticky;top:0;height:100vh;overflow:auto}
.logo{font-weight:700;font-size:16px;padding:4px 10px 14px;display:flex;gap:8px;align-items:center}.logo i{width:24px;height:24px;border-radius:6px;background:var(--ac)}
.grp{font-size:11px;text-transform:uppercase;letter-spacing:.06em;color:var(--mut);padding:14px 10px 6px}
.nv{display:flex;justify-content:space-between;width:100%;text-align:left;font:inherit;color:var(--tx);background:none;border:0;padding:7px 10px;border-radius:6px;cursor:pointer;margin:1px 0}
.nv:hover{background:var(--ins)}.nv.on{background:var(--acs);color:var(--ac);font-weight:600}.nv.soon{color:var(--mut);cursor:default}
.pill{font-size:11px;background:var(--ins);color:var(--in);border-radius:10px;padding:0 7px}
main{min-width:0}
header{display:flex;gap:10px;align-items:center;padding:10px 24px;background:var(--card);border-bottom:1px solid var(--line);flex-wrap:wrap}
input,select,textarea{font:inherit;color:var(--tx);background:var(--bg);border:1px solid var(--line);border-radius:6px;padding:7px 10px;width:100%}
header select{width:auto;font-weight:600}.sp{flex:1}
.av{width:30px;height:30px;border-radius:50%;background:var(--ins);color:var(--in);display:grid;place-items:center;font-weight:600;font-size:12px}
.wrap{padding:20px 24px;max-width:1200px;margin:0 auto}
h1{font-size:20px;margin:0 0 2px}.mut{color:var(--mut)}
.btn{font:inherit;background:var(--ac);color:var(--bt);border:0;border-radius:6px;padding:8px 14px;font-weight:600;cursor:pointer}
.btn.s{background:var(--card);color:var(--tx);border:1px solid var(--line);font-weight:500;padding:5px 10px}.btn.d{background:var(--er)}
.btn:disabled{opacity:.5;cursor:not-allowed}
.card{background:var(--card);border:1px solid var(--line);border-radius:10px;margin-bottom:16px}
.card h2{font-size:14px;margin:0;padding:13px 16px;border-bottom:1px solid var(--line);display:flex;justify-content:space-between;align-items:center;gap:8px}
.pad{padding:14px 16px}
.role{padding:12px 16px;display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start;background:var(--acs);border-color:transparent}
.role ul{margin:4px 0 0;padding-left:18px}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin-bottom:16px}
.kpi{padding:14px 16px;margin:0}.kpi b{display:block;font-size:26px;line-height:1.2}.kpi.al b{color:var(--er)}
.tw{overflow-x:auto}table{width:100%;border-collapse:collapse;min-width:540px}
th{text-align:left;font-weight:500;color:var(--mut);font-size:12px;padding:8px 14px;border-bottom:1px solid var(--line)}
td{padding:9px 14px;border-bottom:1px solid var(--line);vertical-align:middle}tr:last-child td{border:0}
td input{min-width:70px;padding:5px 8px}
.b{display:inline-block;padding:1px 9px;border-radius:10px;font-size:12px;font-weight:500;white-space:nowrap;margin:1px 2px 1px 0}
.b.ok{background:var(--oks);color:var(--ok)}.b.wa{background:var(--was);color:var(--wa)}.b.er{background:var(--ers);color:var(--er)}.b.in{background:var(--ins);color:var(--in)}.b.ac{background:var(--acs);color:var(--ac)}
.todo{list-style:none;margin:0;padding:4px 8px}.todo li{display:flex;justify-content:space-between;gap:8px;align-items:center;padding:9px 8px}.todo li+li{border-top:1px solid var(--line)}.todo small{display:block;color:var(--mut)}
.g2{display:grid;grid-template-columns:260px 1fr;gap:16px;align-items:start}
.pick{display:block;width:100%;text-align:left;font:inherit;color:var(--tx);background:var(--card);border:1px solid var(--line);border-radius:8px;padding:10px 12px;margin-bottom:8px;cursor:pointer}.pick.on{border-color:var(--ac);background:var(--acs)}
label{display:block;font-size:12px;color:var(--mut);margin:10px 0 4px}
.rd{display:flex;gap:8px;align-items:center;font-size:14px;color:var(--tx);margin:0}.rd input{width:auto}
.ov{position:fixed;inset:0;background:#0007;display:grid;place-items:center;padding:16px;z-index:20}
.md{background:var(--card);border-radius:12px;max-width:560px;width:100%;max-height:90vh;overflow:auto;padding:18px;border:1px solid var(--line)}
.md h3{margin:0 0 10px}.acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}
.toast{position:fixed;bottom:calc(16px + env(safe-area-inset-bottom,0px));left:50%;transform:translateX(-50%);background:var(--tx);color:var(--bg);padding:9px 16px;border-radius:8px;z-index:30}
.info{background:var(--ins);color:var(--in);padding:10px 12px;border-radius:8px;margin-top:12px}
.cur{background:var(--acs)}td.c{text-align:center}
ol.h{margin:8px 0 0;padding-left:18px;color:var(--mut)}
.fm{max-width:780px;margin:0 auto}.fm h1,.fm>.mut{text-align:center}.fm .acts{justify-content:center}.fm .card{padding:20px}
.gr{display:grid;grid-template-columns:1fr 1fr;gap:0 14px}.gr4{display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:8px;margin-bottom:8px}
th.so{cursor:pointer;white-space:nowrap}th.so i{font-style:normal;opacity:.45;font-size:11px}th.so i.on{opacity:1;color:var(--ac)}
.pg{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 14px;border-top:1px solid var(--line)}.pg select{width:auto}.pgb{display:flex;gap:4px}.pgb .btn{min-width:34px}.pgb .on{background:var(--ac);color:var(--bt);border-color:var(--ac)}
:root{--bpr:#0f62fe;--bdg:#da1e28;--bok:#198038}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bpr:#4589ff;--bdg:#fa4d56;--bok:#24a148}}
:root[data-theme="dark"]{--bpr:#4589ff;--bdg:#fa4d56;--bok:#24a148}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:40px;padding:0 18px;border-radius:2px;background:var(--bpr);color:#fff;font-weight:500}
.btn:hover{filter:brightness(.92)}.btn:focus-visible{outline:2px solid var(--bpr);outline-offset:2px}
.btn.ok{background:var(--bok)}.btn.d{background:var(--bdg)}
.btn.s{background:transparent;color:var(--bpr);border:1px solid var(--bpr);min-height:32px;padding:0 12px}.btn.s:hover{filter:none;background:var(--acs)}
.btn.s.del{color:var(--bdg);border-color:var(--bdg)}
.pgb .btn.on{background:var(--bpr);color:#fff}
.abar{position:sticky;top:env(safe-area-inset-top,0px);z-index:5;display:flex;align-items:center;gap:8px;flex-wrap:wrap;background:var(--card);border:1px solid var(--line);border-left:4px solid var(--bpr);border-radius:4px;padding:10px 14px;margin-bottom:16px;box-shadow:0 2px 6px #0000000f}
.dl.q{grid-template-columns:140px 1fr 140px 1fr}@media(max-width:760px){.dl.q{grid-template-columns:1fr}}
.pfg{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:16px;margin-bottom:16px}
.rw{display:flex;justify-content:space-between;align-items:center;gap:8px;width:100%}.pfg label.card{display:flex}.pfg label.card.sel{cursor:pointer}
.dv{font-size:12px;margin-left:6px;font-weight:600;color:var(--mut)}.dv.g{color:var(--ok)}.dv.b{color:var(--er)}.kp{display:flex;flex-wrap:wrap;gap:2px;width:100%}.kp .t{width:100%;font-size:12px;font-weight:600;margin-top:4px}.pfg label.card.sel:hover{border-color:var(--bpr)}.pfg label.card:has(input:checked){border-color:var(--bpr);box-shadow:0 0 0 1px var(--bpr);background:var(--acs)}.pfg .card{margin:0;display:flex;flex-direction:column;gap:6px;align-items:flex-start}
.crumb{color:var(--mut);margin-bottom:6px}.crumb a{color:var(--ac);text-decoration:none}.fh{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:14px}.fh h1{margin:0}
.g3{display:grid;grid-template-columns:1fr 340px;gap:16px;align-items:start}.dl{display:grid;grid-template-columns:150px 1fr;gap:8px 12px;margin:0;padding:14px 16px}.dl dt{color:var(--mut)}.dl dd{margin:0}
.st{list-style:none;margin:0;padding:12px 16px}.st li{padding:4px 0 4px 22px;position:relative;color:var(--mut)}.st li:before{content:"";position:absolute;left:0;top:10px;width:10px;height:10px;border-radius:50%;border:2px solid var(--line)}.st li.d{color:var(--tx)}.st li.d:before{background:var(--ok);border-color:var(--ok)}.st li.c{color:var(--ac);font-weight:600}.st li.c:before{background:var(--ac);border-color:var(--ac)}
.lhead{display:flex;justify-content:space-between;align-items:center;margin:14px 0 6px}
.lhead label{margin:0}
.ltbl{border:1px solid var(--line);border-radius:6px;overflow:hidden;margin-bottom:8px}
.ltbl table{min-width:100%}
.ltbl th{background:var(--bg);padding:6px 10px}
.ltbl td{padding:6px 8px}
@media(max-width:900px){.g2,.g3{grid-template-columns:1fr}}@media(max-width:560px){.gr{grid-template-columns:1fr}.gr4{grid-template-columns:1fr 1fr}.dl{grid-template-columns:1fr}}
@media(max-width:760px){.app{grid-template-columns:1fr}aside{display:none}.wrap{padding:14px}header{padding:10px 14px}}
</style>
</head>
<body>
<div class="app">
<aside><div class="logo"><i></i>Mon ERP</div><div class="grp">Module actif</div><div id="nav"></div>
<div class="grp">Prochainement</div><div class="nv soon">Stock <span class="pill">bientôt</span></div><div class="nv soon">Ventes <span class="pill">bientôt</span></div><div class="nv soon">Finance <span class="pill">bientôt</span></div><div class="nv soon">RH <span class="pill">bientôt</span></div></aside>
<main>
<header><b>Achat</b><span class="sp"></span><label class="mut" for="role" style="margin:0">Voir en tant que</label><select id="role" onchange="setRole(this.value)"></select><button class="btn s" onclick="theme()">Thème</button><div class="av" id="av"></div></header>
<div class="wrap"><div class="card role" id="rb"></div><div id="v"></div></div>
</main></div>
<div id="m"></div><div id="t"></div>
<script>
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),fmt=n=>Number(n).toLocaleString('fr-FR')+' Ar',bd=(t,c)=>`<span class="b ${c}">${t}</span>`;
const PG=n=>`<div class="pg" title="Maquette : tri et pagination à implémenter côté serveur"><span class="mut">Page 1 sur 3</span><span class="pgb"><button class="btn s" disabled>‹</button><button class="btn s on">1</button><button class="btn s">2</button><button class="btn s">3</button><button class="btn s">›</button></span><select aria-label="Lignes par page"><option>10 / page</option><option>25 / page</option><option>50 / page</option></select></div>`;
const tbl=(h,r,np)=>`<div class="tw"><table><thead><tr>${h.map((x,i)=>{const s=!np&&x.trim();return `<th${s?' class="so"':''}>${x}${s?(i?' <i>↕</i>':' <i class="on">▲</i>'):''}</th>`}).join('')}</tr></thead><tbody>${r.map(x=>`<tr>${x.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${np?'':PG(r.length)}`;
const ME='Rivo A.',LIM=100000;
const MENU={dash:'Tableau de bord',da:'Demandes d’achat',off:'Comparaison des offres',bc:'Commandes',br:'Réceptions',fa:'Factures',rc:'Réclamations',dr:'Rôles et droits'};
const R={
dem:{n:'Demandeur',u:'RA',m:['dash','da','off','bc','rc','dr'],c:['Créer et soumettre une demande d’achat multi-lignes','Corriger et resoumettre une demande rejetée','Choisir une offre selon le délai dont il a besoin','Suivre ses commandes et le reste à livrer','Faire une réclamation au fournisseur']},
sup:{n:'Supérieur hiérarchique',u:'MR',m:['dash','da','dr'],c:['Approuver une demande d’achat','Rejeter une demande (motif obligatoire)']},
ach:{n:'Service Achat',u:'NT',m:['dash','da','off','bc','br','rc','dr'],c:['Vérifier le stock et distribuer les articles','Consulter 3 fournisseurs au moins et saisir les pro-forma','Suggérer une offre avec la raison','Suivre les commandes et les réclamations']},
fin:{n:'Finance',u:'VL',m:['dash','off','bc','fa','dr'],c:['Suggérer ce que l’entreprise peut supporter','Faire seule le choix jusqu’à 100 000 Ar inclus','Rapprocher la facture et la réception','Organiser le paiement']},
dg:{n:'Direction Générale',u:'DG',m:['dash','off','bc','dr'],c:['Faire obligatoirement le choix au-dessus de 100 000 Ar','Consulter les suggestions de l’Achat, de la Finance et du demandeur','Utiliser l’aide du système (visible par le DG seul)','Lancer le bon de commande']},
rec:{n:'Réceptionnaire',u:'HM',m:['dash','bc','br','dr'],c:['Réceptionner et contrôler BL = BR','Mettre à jour le reste à livrer','Établir un bon de retour (défectueux ou excédent)']}};
const ST={att:['En attente de validation','wa'],rej:['Rejetée','er'],stk:['Vérification du stock','in'],pro:['Pro-forma à saisir','in'],pf:['Choix en cours','ac'],bc:['BC lancé','ok'],dis:['Distribué depuis le stock','ok']};
const OS={liv:['En attente de livraison','in'],part:['Livraison partielle','wa'],rec:['Réceptionnée','ok']};

// Helpers pour le calcul multi-lignes sur les DA
const daMnt=d=>d.L.reduce((s,l)=>s+(l.q*l.pu),0);
const daQty=d=>d.L.reduce((s,l)=>s+l.q,0);

const D={da:[
{id:'DA-0142',obj:'Équipement postes informatiques',L:[{a:'Souris sans fil',q:10,pu:3500},{a:'Clés USB 32 Go',q:10,pu:5000}],dem:ME,date:'18/12/2026',cc:'Informatique',justif:'Renouvellement périphériques équipe dev',st:'att',h:['Soumise par Rivo A.'],off:[],sug:{}},
{id:'DA-0143',obj:'Consommables impression',L:[{a:'Cartouches d’encre noire',q:6,pu:6500},{a:'Cartouches couleur',q:4,pu:6250}],dem:'Tiana M.',date:'15/12/2026',cc:'Administration',justif:'Stock secrétariat épuisé',st:'stk',h:['Soumise par Tiana M.','Approuvée par le supérieur'],off:[],sug:{}},
{id:'DA-0140',obj:'Fournitures papeterie T4',L:[{a:'Ramettes Papier A4',q:20,pu:5000},{a:'Classeurs à levier',q:10,pu:2000}],dem:ME,date:'16/12/2026',cc:'Administration',justif:'Archivage fin d’année',st:'pf',h:['Soumise','Approuvée','Pro-forma saisis par le Service Achat'],off:[{f:'Bureau Plus',p:120000,l:5,y:30},{f:'Papeterie Tana',p:114000,l:10,y:15},{f:'Office Mada',p:126000,l:3,y:45}],sug:{ach:{i:0,r:'Bon équilibre prix et délai'}}},
{id:'DA-0145',obj:'Équipement audio support',L:[{a:'Casques micro USB',q:6,pu:15000}],dem:ME,date:'22/12/2026',cc:'Support',justif:'Nouveaux agents téléconseillers',st:'pf',h:['Soumise','Approuvée','Pro-forma saisis par le Service Achat'],off:[{f:'Digital Store',p:90000,l:7,y:30},{f:'Tech Mada',p:94000,l:4,y:15},{f:'Info Center',p:87000,l:12,y:45}],sug:{}},
{id:'DA-0144',obj:'Mobilier salle réunion',L:[{a:'Chaises ergonomiques',q:5,pu:220000},{a:'Table conférence',q:1,pu:150000}],dem:ME,date:'20/12/2026',cc:'Administration',justif:'Aménagement annexe',st:'rej',h:['Soumise','Rejetée par le supérieur'],mo:'Budget du trimestre dépassé',off:[],sug:{}}],
bc:[{id:'BC-0087',obj:'Écrans 24"',fo:'Office Mada',st:'liv',L:[{a:'Écran 24"',c:5,r:0}],ret:0},
{id:'BC-0085',obj:'Souris et clés USB',fo:'Bureau Plus',st:'part',L:[{a:'Clés USB',c:10,r:10},{a:'Souris',c:10,r:0}],ret:0},
{id:'BC-0080',obj:'Toner',fo:'Digital Store',st:'rec',L:[{a:'Toner',c:8,r:8}],ret:0}],
fa:[{id:'FA-0311',no:'F-2026-118',bc:'BC-0085',date:'06/12/2026',ech:'05/01/2027',st:'att',log:['Facture saisie : non conforme, bloquée','Email envoyé à Bureau Plus : quantité facturée supérieure à la reçue'],L:[{a:'Clés USB',q:10,pu:4500},{a:'Souris',q:10,pu:3500}]},{id:'FA-0309',no:'T-0952',bc:'BC-0080',date:'01/12/2026',ech:'31/12/2026',st:'att',log:['Facture saisie : conforme à la réception'],L:[{a:'Toner',q:8,pu:35000}]}],
rc:[{id:'RC-0012',bc:'BC-0080',t:'Détérioration',d:'Carton abîmé à la livraison',date:'05/12/2026'}]};

let role='dem',view='dash',sel=null,editId=null;
const PAR={nfa:'fa',fbr:'br',fcmp:'off',fda:'da',new:'da',fbc:'bc',ffa:'fa',frc:'rc'};
const sum=(o,k)=>o.L.reduce((s,l)=>s+l[k],0),oc=id=>D.bc.find(o=>o.id===id),dg=id=>D.da.find(d=>d.id===id);
const myDA=()=>D.da.filter(d=>role!=='dem'||d.dem===ME);

function toast(x){const t=$('#t');t.innerHTML=`<div class="toast">${esc(x)}</div>`;setTimeout(()=>t.innerHTML='',2600)}
function modal(h){$('#m').innerHTML=`<div class="ov" onclick="if(event.target===this)closeM()"><div class="md">${h}</div></div>`}
function closeM(){$('#m').innerHTML=''}
function theme(){const h=document.documentElement,d=h.dataset.theme==='dark'||(!h.dataset.theme&&matchMedia('(prefers-color-scheme:dark)').matches);h.dataset.theme=d?'light':'dark'}
function nav(v,id){if(v!=='new')editId=null;view=id&&{off:'fcmp',br:'fbr'}[v]||v;sel=id||null;render()}
function setRole(r){role=r;if(view==='nfa'&&r!=='fin')view='fa';if(view==='new'&&r!=='dem')view='da';if(!R[r].m.includes(PAR[view]||view))view='dash';render()}

function todos(){const t=[];
if(role==='sup')D.da.filter(d=>d.st==='att').forEach(d=>t.push(['Valider '+d.id,d.obj+' ('+d.L.length+' ligne(s)) · '+fmt(daMnt(d)),'da',d.id]));
if(role==='ach'){D.da.filter(d=>d.st==='stk').forEach(d=>t.push(['Vérifier le stock : '+d.id,d.obj+' ('+d.L.length+' ligne(s))','da',d.id]));D.da.filter(d=>d.st==='pro').forEach(d=>t.push(['Saisir les pro-forma : '+d.id,'3 fournisseurs minimum','off',d.id]));D.da.filter(d=>d.st==='pf'&&!d.sug.ach).forEach(d=>t.push(['Suggérer une offre : '+d.id,d.obj,'off',d.id]))}
if(role==='dem'){D.da.filter(d=>d.dem===ME&&d.st==='pf'&&!d.sug.dem).forEach(d=>t.push(['Indiquer votre offre : '+d.id,'Selon le délai dont vous avez besoin','off',d.id]));D.da.filter(d=>d.dem===ME&&d.st==='rej').forEach(d=>t.push(['Corriger '+d.id,'Rejetée : '+d.mo,'da',d.id]))}
if(role==='fin'){D.da.filter(d=>d.st==='pf'&&daMnt(d)<=LIM).forEach(d=>t.push(['Choisir l’offre : '+d.id,fmt(daMnt(d))+' · décision Finance','off',d.id]));D.da.filter(d=>d.st==='pf'&&daMnt(d)>LIM&&!d.sug.fin).forEach(d=>t.push(['Suggérer une offre : '+d.id,'Budget à confirmer','off',d.id]));D.fa.filter(f=>f.st==='att'&&fbl(f).length).forEach(f=>t.push(['Facture '+f.id+' bloquée','Facturé > reçu','fa']))}
if(role==='dg')D.da.filter(d=>d.st==='pf'&&daMnt(d)>LIM).forEach(d=>t.push(['Choisir l’offre : '+d.id,fmt(daMnt(d))+' · décision obligatoire','off',d.id]));
if(role==='rec')D.bc.filter(o=>o.st!=='rec').forEach(o=>t.push(['Réceptionner '+o.id,o.obj,'br',o.id]));
return t}

function render(){closeM();
$('#role').innerHTML=Object.keys(R).map(k=>`<option value="${k}" ${k===role?'selected':''}>${R[k].n}</option>`).join('');
$('#av').textContent=R[role].u;
$('#nav').innerHTML=R[role].m.map(k=>`<button class="nv ${k===(PAR[view]||view)?'on':''}" onclick="nav('${k}')">${MENU[k]}</button>`).join('');
$('#rb').innerHTML=`<div><b>${R[role].n}</b><div class="mut">Ce que ce rôle peut faire :</div></div><ul>${R[role].c.map(x=>`<li>${x}</li>`).join('')}</ul>`;
$('#v').innerHTML=({dash:vDash,da:vDA,new:vNew,off:vOff,bc:vBC,br:vBR,fa:vFA,rc:vRC,dr:vDr,fda:fDA,fbc:fBC,ffa:fFA,frc:fRC,fcmp:vCmp,fbr:vRec,nfa:vNFa})[view]()}

function vDash(){const T=todos();return `<h1>Tableau de bord</h1><p class="mut">Vue d’ensemble de vos activités d’achat.</p>
<div class="kpis"><div class="card kpi"><span class="mut">DA à valider</span><b>${D.da.filter(d=>d.st==='att').length}</b></div><div class="card kpi"><span class="mut">Offres à traiter</span><b>${D.da.filter(d=>d.st==='pf'||d.st==='pro').length}</b></div><div class="card kpi"><span class="mut">Commandes en cours</span><b>${D.bc.filter(o=>o.st!=='rec').length}</b></div><div class="card kpi al"><span class="mut">Factures bloquées</span><b>${D.fa.filter(f=>f.st==='att'&&fbl(f).length).length}</b></div></div>
<div class="card"><h2>À traiter <span class="pill">${T.length}</span></h2>${T.length?`<ul class="todo">${T.map(x=>`<li><div>${esc(x[0])}<small>${esc(x[1])}</small></div><button class="btn s" onclick="nav('${x[2]==='da'&&x[3]?'fda':x[2]}','${x[3]||''}')">Ouvrir</button></li>`).join('')}</ul>`:'<div class="pad mut">Rien à traiter pour ce rôle.</div>'}</div>`}

function vDA(){return `<div class="card"><h2>Demandes d’achat ${role==='dem'?'<button class="btn" onclick="editId=null;nav(\'new\')">+ Nouvelle demande</button>':''}</h2>${tbl(['N°','Objet','Lignes','Demandeur','Montant estimé','Souhaité pour','Statut',''],myDA().map(d=>[d.id,esc(d.obj),`${d.L.length} article(s)`,d.dem,fmt(daMnt(d)),d.date,bd(...ST[d.st]),`<button class="btn s" onclick="nav('fda','${d.id}')">Voir la fiche</button>`]))}</div>`}

function chg(id,st,h,msg){const d=dg(id);d.st=st;d.h.push(h);closeM();toast(msg);render()}
const appr=id=>chg(id,'stk','Approuvée par le supérieur','DA approuvée : Service Achat notifié');
function rej(id){const m=$('#mo').value.trim();if(!m)return toast('Le motif est obligatoire');dg(id).mo=m;chg(id,'rej','Rejetée par le supérieur','DA rejetée : demandeur notifié')}
const stk=(id,y)=>y?chg(id,'dis','Articles distribués depuis le stock','Articles distribués, demande terminée'):chg(id,'pro','Articles absents du stock','Passez aux pro-forma');
const editDA=id=>{editId=id;nav('new')};

// --- FORMULAIRE MULTI-LIGNES DE DEMANDE D'ACHAT ---
let draftL=[];
function vNew(){
  const d=editId?dg(editId):null;
  draftL=d?d.L.map(x=>({...x})):[{a:'',q:1,pu:0}];
  const isoDate=d?d.date.split('/').reverse().join('-'):'';
  setTimeout(renderLines,0);
  return `<div class="fm">
    <h1>${d?'Corriger la demande '+d.id:'Nouvelle demande d’achat'}</h1>
    <p class="mut">Elle sera envoyée à votre supérieur hiérarchique pour validation.</p>
    <div class="card">
      ${d&&d.mo?`<div class="info" style="margin:0 0 12px;border-left:4px solid var(--er)"><b>Motif du rejet :</b> ${esc(d.mo)}</div>`:''}
      <label>Objet global de la demande</label>
      <input id="n1" placeholder="Ex : Fournitures de bureau, Équipement informatique..." value="${d?esc(d.obj):''}">
      <div class="gr">
        <div><label>Date souhaitée</label><input id="n3" type="date" value="${isoDate}"></div>
        <div><label>Centre de coût</label><select id="n4">
          ${['Administration','Informatique','Support','Production'].map(c=>`<option ${d&&d.cc===c?'selected':''}>${c}</option>`).join('')}
        </select></div>
      </div>

      <div class="lhead">
        <label>Articles demandés (${'<span id="lcnt">1</span>'})</label>
        <button type="button" class="btn s" onclick="addLine()">+ Ajouter une ligne</button>
      </div>
      <div class="ltbl">
        <table>
          <thead>
            <tr>
              <th style="width:42%">Désignation de l'article</th>
              <th style="width:16%">Quantité</th>
              <th style="width:22%">Prix unit. estimé (Ar)</th>
              <th style="width:15%">Sous-total</th>
              <th style="width:5%"></th>
            </tr>
          </thead>
          <tbody id="da_lines"></tbody>
        </table>
      </div>
      <div class="info" id="da_tot" style="margin-top:6px;display:flex;justify-content:space-between;align-items:center">
        <span>Total estimé : <b>0 Ar</b></span>
        <span id="da_lim" class="mut">Circuit : Finance (≤ 100 000 Ar)</span>
      </div>

      <label>Justification</label>
      <textarea id="n6" rows="3" placeholder="Précisez le contexte et l'utilité de cet achat...">${d?esc(d.justif||''):''}</textarea>
      <div class="acts">
        <button class="btn" onclick="subDA()">${d?'Resoumettre la demande':'Soumettre'}</button>
        <button class="btn s" onclick="nav('${d?'fda':'da'}','${d?d.id:''}')">Annuler</button>
      </div>
    </div>
  </div>`;
}

function syncDraft(){
  draftL.forEach((l,i)=>{
    const aEl=$('#la'+i),qEl=$('#lq'+i),pEl=$('#lp'+i);
    if(aEl)l.a=aEl.value;
    if(qEl)l.q=Math.max(0,+qEl.value||0);
    if(pEl)l.pu=Math.max(0,+pEl.value||0);
  });
}

function renderLines(){
  const tb=$('#da_lines');if(!tb)return;
  tb.innerHTML=draftL.map((l,i)=>`<tr>
    <td><input id="la${i}" placeholder="Nom de l'article..." value="${esc(l.a)}" oninput="updLine(${i})"></td>
    <td><input id="lq${i}" type="number" min="1" value="${l.q}" oninput="updLine(${i})"></td>
    <td><input id="lp${i}" type="number" min="0" value="${l.pu||''}" placeholder="0" oninput="updLine(${i})"></td>
    <td id="ls${i}" style="white-space:nowrap;font-weight:500">${fmt(l.q*l.pu)}</td>
    <td>${draftL.length>1?`<button type="button" class="btn s del" title="Supprimer la ligne" onclick="delLine(${i})">✕</button>`:''}</td>
  </tr>`).join('');
  $('#lcnt').textContent=draftL.length;
  calcDATot();
}

function updLine(i){
  draftL[i].a=$('#la'+i).value;
  draftL[i].q=Math.max(0,+$('#lq'+i).value||0);
  draftL[i].pu=Math.max(0,+$('#lp'+i).value||0);
  $('#ls'+i).textContent=fmt(draftL[i].q*draftL[i].pu);
  calcDATot();
}

function addLine(){
  syncDraft();
  draftL.push({a:'',q:1,pu:0});
  renderLines();
}

function delLine(i){
  if(draftL.length<=1)return;
  syncDraft();
  draftL.splice(i,1);
  renderLines();
}

function calcDATot(){
  const tot=draftL.reduce((s,l)=>s+(l.q*l.pu),0);
  const el=$('#da_tot'),lim=$('#da_lim');
  if(el)el.querySelector('b').textContent=fmt(tot);
  if(lim)lim.textContent=tot>LIM?'Circuit : Direction Générale (> 100 000 Ar)':'Circuit : Finance (≤ 100 000 Ar)';
}

function subDA(){
  syncDraft();
  const obj=$('#n1').value.trim(),dt=$('#n3').value.trim(),cc=$('#n4').value,justif=$('#n6').value.trim();
  if(!obj||!dt||!justif)return toast('Objet, date souhaitée et justification obligatoires');
  if(!draftL.length||draftL.some(l=>!l.a.trim()||l.q<=0))return toast('Renseignez la désignation et une quantité valide pour chaque ligne');
  const cleanL=draftL.map(l=>({a:l.a.trim(),q:l.q,pu:l.pu}));
  const fDate=dt.split('-').reverse().join('/');

  if(editId){
    const d=dg(editId);
    d.obj=obj;d.date=fDate;d.cc=cc;d.justif=justif;d.L=cleanL;d.mo='';d.st='att';
    d.h.push('Corrigée et resoumise par '+ME);
    editId=null;
    toast('Demande corrigée et renvoyée au supérieur');
    return nav('fda',d.id);
  }
  const n='DA-0'+(146+D.da.length-5);
  D.da.unshift({id:n,obj,L:cleanL,dem:ME,date:fDate,cc,justif,st:'att',h:['Soumise par '+ME],off:[],sug:{}});
  toast('Demande envoyée au supérieur hiérarchique');
  nav('fda',n);
}

// --- COMPARAISON DES OFFRES ---
const LB={ach:'Suggestion Achat',fin:'Suggestion Finance',dem:'Choix du demandeur'};
function best(d){const k=d.crit;if(!k)return -1;let b=0;d.off.forEach((o,i)=>{if(o[k]<d.off[b][k])b=i});return b}
const cmpL=()=>myDA().filter(d=>d.st==='pro'||d.st==='pf');
function vOff(){const L=cmpL();return `<h1>Comparaison des offres</h1><p class="mut">Demandes en consultation des fournisseurs ou en attente de choix. Ouvrez une demande pour comparer ses pro-forma.</p><div class="card">${L.length?tbl(['N° DA','Objet','Lignes','Demandeur','Montant estimé','Pro-forma','Avis','Décision','Statut',''],L.map(d=>[d.id,esc(d.obj),`${d.L.length} art.`,d.dem,fmt(daMnt(d)),`<b>${d.off.length}</b> saisi(s)`+(d.off.length<3?' '+bd('3 min.','wa'):''),d.st==='pf'?Object.keys(d.sug).length+' / 3':'—',daMnt(d)>LIM?'DG':'Finance',bd(...ST[d.st]),`<button class="btn s" onclick="nav('off','${d.id}')">Ouvrir</button>`])):'<div class="pad mut">Aucune demande à comparer.</div>'}</div>`}

function vCmp(){const L=cmpL();
const d=dg(sel);if(!d||!L.includes(d))return vOff();
const mnt=daMnt(d);
let p;
if(d.st==='pro')p=role==='ach'?`<div class="abar"><b>Pro-forma</b><span class="mut">· ${d.off.length} saisi(s) sur 3 minimum</span><span class="sp"></span><button class="btn s" onclick="pfM('${d.id}')">+ Saisir un pro-forma</button><button class="btn ok" onclick="pfOk('${d.id}')" ${d.off.length<3?'disabled':''}>✓ Valider et passer au choix</button></div>${d.off.length?`<div class="pfg">${d.off.map((o,i)=>`<div class="card pad"><b>${esc(o.f)}</b><span class="mut">Pro-forma ${i+1}</span><dl class="dl" style="padding:6px 0;grid-template-columns:100px 1fr;width:100%"><dt>Prix total</dt><dd>${fmt(o.p)}</dd><dt>Livraison</dt><dd>${o.l} j</dd><dt>Paiement</dt><dd>${o.y} j</dd></dl><button class="btn s" onclick="pfDel('${d.id}',${i})">Supprimer</button></div>`).join('')}</div>`:'<div class="card pad mut">Aucun pro-forma saisi. Cliquez sur « Saisir un pro-forma » pour ajouter le premier.</div>'}`:`<div class="card pad mut">En attente des pro-forma du Service Achat.</div>`;
else{const all=['ach','fin','dg'].includes(role),sg=d.sug,bs=role==='dg'&&d.sys?best(d):-1;
const tags=i=>Object.keys(sg).filter(k=>sg[k].i===i&&(all||k===role)).map(k=>bd(LB[k],'ac')).join('')+(i===bs?bd('Suggestion du système','ok'):'');
let bar='';const dec=(role==='fin'&&mnt<=LIM)||(role==='dg'&&mnt>LIM),sv=['dem','ach','fin'].includes(role);
const rad=i=>(sv||dec)?`<input type="radio" name="o" value="${i}" onchange="refSel()" style="width:auto">`:'';
p=((sv||dec)?`<p class="mut">Cliquez sur une offre pour la prendre comme référence : les autres offres affichent leur écart (prix, livraison, paiement) et un verdict indique si votre choix est optimal.</p>`:'')+`<div class="pfg">${d.off.map((o,i)=>`<label class="card pad${(sv||dec)?' sel':''}" data-p="${o.p}" data-l="${o.l}" data-y="${o.y}"><span class="rw"><b>${esc(o.f)}</b>${rad(i)}</span><span class="mut">Pro-forma ${i+1}</span><dl class="dl" style="padding:6px 0;grid-template-columns:100px 1fr;width:100%"><dt>Prix total</dt><dd>${fmt(o.p)}<span class="dv" data-k="p"></span></dd><dt>Livraison</dt><dd>${o.l} j<span class="dv" data-k="l"></span></dd><dt>Paiement</dt><dd>${o.y} j<span class="dv" data-k="y"></span></dd></dl><span>${tags(i)}</span><span class="kp"></span></label>`).join('')}</div>`;
if(all&&Object.keys(sg).length)p+=`<div class="card pad"><b>Raisons indiquées</b>${Object.keys(sg).map(k=>`<div class="mut">${LB[k]} : ${esc(sg[k].r)}</div>`).join('')}</div>`;
let a='';
if(role==='dg'&&mnt>LIM)a=`<label>Critère d’aide à la décision (visible par le DG seul)</label><select onchange="crit('${d.id}',this.value)"><option value="">Choisir…</option><option value="p" ${d.crit==='p'?'selected':''}>Prix</option><option value="l" ${d.crit==='l'?'selected':''}>Délai de livraison</option><option value="y" ${d.crit==='y'?'selected':''}>Délai de paiement</option></select><div class="acts"><button class="btn s" onclick="sys('${d.id}')">Voir la suggestion du système</button></div>`;
if(role==='dg'&&mnt<=LIM||role==='sup')a='';
if(sv||dec)bar=`<span class="mut">Cliquez sur une offre, puis :</span>`+(sv?`<button class="btn s" onclick="askR('sug','${d.id}')">${role==='dem'?'Enregistrer ma sélection':'Enregistrer ma suggestion'}</button>`:'')+(dec?`<button class="btn" onclick="askR('pick','${d.id}')">Valider le choix et lancer le BC</button>`:'');
else a+=`<div class="info">Lecture seule pour ce rôle.</div>`;
if(role==='dg'&&mnt<=LIM)a=`<div class="info">Montant ≤ 100 000 Ar : le choix est géré par la Finance.</div>`;
if(role==='fin'&&mnt>LIM)a+=`<div class="info">Montant > 100 000 Ar : la Finance suggère, le DG choisit.</div>`;
p=(bar?`<div class="abar"><b>Actions</b><span class="mut">· ${R[role].n}</span><span class="sp"></span>${bar}</div>`:'')+p+(a?`<div class="card pad">${a}</div>`:'')}
const linesCard=`<div class="card"><h2>Détail des articles demandés (${d.L.length})</h2>${tbl(['Article','Quantité','Prix unit. estimé','Sous-total estimé'],d.L.map(l=>[esc(l.a),l.q,fmt(l.pu),fmt(l.q*l.pu)]),1)}</div>`;
return `<div class="crumb"><a href="#" onclick="nav('off');return false">Comparaison des offres</a> › ${d.id}</div><div class="fh"><h1>${d.id} · ${esc(d.obj)}</h1>${bd(...ST[d.st])}<span class="sp"></span><button class="btn s" onclick="nav('fda','${d.id}')">Fiche de la demande</button><button class="btn s" onclick="nav('off')">← Retour à la liste</button></div><div class="card"><dl class="dl q"><dt>Demandeur</dt><dd>${d.dem}</dd><dt>Montant estimé</dt><dd>${fmt(mnt)}</dd><dt>Articles / Qté tot.</dt><dd>${d.L.length} ligne(s) · ${daQty(d)} unité(s)</dd><dt>Date souhaitée</dt><dd>${d.date}</dd><dt>Centre de coût</dt><dd>${d.cc}</dd><dt>Décision</dt><dd>${mnt>LIM?'DG (> 100 000 Ar)':'Finance (≤ 100 000 Ar)'}</dd></dl></div>${linesCard}${p}`}

function refSel(){const cs=[...document.querySelectorAll('.pfg label.card')],r=document.querySelector('input[name=o]:checked');if(!r)return;const i=+r.value,g=(c,k)=>+c.dataset[k],A=cs[i],K={p:['Prix',-1,' Ar'],l:['Livraison',-1,' j'],y:['Paiement',1,' j']},f=n=>Math.abs(n).toLocaleString('fr-FR');
cs.forEach((c,j)=>{c.querySelectorAll('.dv').forEach(s=>{const k=s.dataset.k,dd=g(c,k)-g(A,k);if(j===i){s.className='dv';s.textContent='· référence'}else if(!dd){s.className='dv';s.textContent='· identique'}else{s.className='dv '+(dd*K[k][1]>0?'g':'b');s.textContent='· '+(dd>0?'+':'−')+f(dd)+K[k][2]+(k==='p'?' ('+Math.round(Math.abs(dd)/g(A,k)*100)+' %)':'')}});
const kp=c.querySelector('.kp');if(j!==i){kp.innerHTML='';return}
let n=0,h='';Object.keys(K).forEach(k=>{const v=cs.map(x=>g(x,k)),best=K[k][1]<0?Math.min(...v):Math.max(...v);if(g(A,k)===best){n++;h+=`<span class="b ok">✓ ${K[k][0]} optimal</span>`}else h+=`<span class="b wa">${K[k][0]} : ${K[k][1]<0?'−':'+'}${f(best-g(A,k))}${K[k][2]} possible</span>`});
kp.innerHTML=`<span class="t" style="color:var(--${n===3?'ok':n?'wa':'er'})">${n} / 3 critères optimaux</span>`+h})}

function pfM(id){modal(`<h3>Saisir un pro-forma</h3><label>Fournisseur</label><input id="pf"><div class="gr"><div><label>Prix total global (Ar)</label><input id="pp" type="number" min="0"></div><div><label>Délai de livraison (jours)</label><input id="pl" type="number" min="0"></div></div><label>Délai de paiement (jours)</label><input id="py" type="number" min="0"><div class="acts"><button class="btn" onclick="pfAdd('${id}')">Ajouter le pro-forma</button><button class="btn s" onclick="closeM()">Annuler</button></div>`)}
function pfAdd(id){const f=$('#pf').value.trim(),p=+$('#pp').value,l=+$('#pl').value,y=+$('#py').value;if(!f||!p||!l||!y)return toast('Tous les champs sont obligatoires');dg(id).off.push({f,p,l,y});toast('Pro-forma ajouté');render()}
function pfDel(id,i){dg(id).off.splice(i,1);render()}
function pfOk(id){const d=dg(id);if(d.off.length<3)return toast('3 pro-forma minimum');d.st='pf';d.h.push(d.off.length+' pro-forma saisis par le Service Achat');toast('Comparaison disponible : Finance et DG notifiés');render()}

const crit=(id,v)=>{const d=dg(id);d.crit=v;d.sys=false;render()};
function sys(id){const d=dg(id);if(!d.crit)return toast('Choisissez d’abord un critère');d.sys=true;render()}
function rd(){const r=document.querySelector('input[name=o]:checked'),z=($('#rz')||{value:''}).value.trim();if(!r)return toast('Sélectionnez une offre'),null;if(!z)return toast('La raison est obligatoire'),null;return{i:+r.value,r:z}}
function sug(id){const x=rd();if(!x)return;const d=dg(id);d.sug[role]=x;d.h.push((role==='dem'?'Sélection':'Suggestion')+' enregistrée : '+R[role].n);toast('Enregistré avec la raison');render()}
function pick(id){
  const x=rd();if(!x)return;
  const d=dg(id),o=d.off[x.i],n='BC-0'+(88+D.bc.length-3);
  d.st='bc';
  d.h.push('Choix par '+R[role].n+' : '+o.f);
  // Transfert de TOUTES les lignes de la DA vers le Bon de Commande
  const bcLines=d.L.map(l=>({a:l.a,c:l.q,r:0}));
  D.bc.unshift({id:n,da:d.id,obj:d.obj,fo:o.f,st:'liv',L:bcLines,ret:0});
  toast(n+' lancé ('+bcLines.length+' ligne(s)) : engagement ferme');
  nav('bc');
}

function vBC(){return `<div class="card"><h2>Commandes</h2>${tbl(['BC','Objet','Fournisseur','Commandé','Reçu','Reste à livrer','Statut',''],D.bc.map(o=>{const c=sum(o,'c'),r=sum(o,'r');return [o.id,esc(o.obj),o.fo,c,r,c-r,bd(...OS[o.st])+(o.ret?bd('Retour : '+o.ret,'er'):''),`<button class="btn s" onclick="nav('fbc','${o.id}')">Voir la fiche</button> `+(role==='dem'||role==='ach'?`<button class="btn s" onclick="clm('${o.id}')">Réclamer</button>`:'')+(role==='rec'&&o.st!=='rec'?`<button class="btn s" onclick="nav('br','${o.id}')">Réceptionner</button>`:'')]}))}</div>`}
function clm(id){modal(`<h3>Réclamation · ${id}</h3><div class="mut">Formulaire prérempli avec la commande et la réception.</div><label>Type</label><select id="ct"><option>Détérioration</option><option>Mauvaise qualité</option><option>Autre</option></select><label>Ce qui n’a pas fonctionné</label><textarea id="cd" rows="3"></textarea><div class="acts"><button class="btn" onclick="sendC('${id}')">Envoyer par email au fournisseur</button><button class="btn s" onclick="closeM()">Annuler</button></div>`)}
function sendC(id){const z=$('#cd').value.trim();if(!z)return toast('Décrivez le problème');D.rc.unshift({id:'RC-0'+(13+D.rc.length-1),bc:id,t:$('#ct').value,d:z,date:'09/12/2026'});closeM();toast('Réclamation envoyée et tracée');nav('rc')}
function vRC(){return `<div class="card"><h2>Réclamations</h2>${tbl(['N°','Commande','Type','Description','Date','Statut',''],D.rc.map(c=>[c.id,c.bc,c.t,esc(c.d),c.date,bd(c.st||'Envoyée',c.st?'ok':'wa'),`<button class="btn s" onclick="nav('frc','${c.id}')">Voir la fiche</button>`]))}</div>`}
function vBR(){return `<h1>Réceptions</h1><p class="mut">Bons de commande et leur avancement de livraison. Ouvrez un bon pour réceptionner la marchandise.</p><div class="card">${tbl(['BC','Objet','Fournisseur','Demande','Commandé','Reçu','Reste à livrer','Statut',''],D.bc.map(o=>[o.id,esc(o.obj),o.fo,o.da||'—',sum(o,'c'),sum(o,'r'),sum(o,'c')-sum(o,'r'),bd(...OS[o.st]),`<button class="btn s" onclick="nav('br','${o.id}')">${role==='rec'&&o.st!=='rec'?'Réceptionner':'Ouvrir'}</button>`]))}</div>`}

function vRec(){
const o=oc(sel);if(!o)return vBR();const w=role==='rec'&&o.st!=='rec';
return `<div class="crumb"><a href="#" onclick="nav('br');return false">Réceptions</a> › ${o.id}</div><div class="fh"><h1>${o.id} · ${esc(o.obj)}</h1>${bd(...OS[o.st])}<span class="sp"></span><button class="btn s" onclick="nav('fbc','${o.id}')">Fiche du bon de commande</button><button class="btn s" onclick="nav('br')">← Retour à la liste</button></div><div class="abar"><b>Actions</b><span class="mut">· ${R[role].n}</span><span class="sp"></span>${w?`<button class="btn ok" onclick="recv('${o.id}')">✓ Valider la réception</button>`:`<span class="mut">${o.st==='rec'?'Livraison complète : réception terminée.':'Lecture seule : seul le réceptionnaire valide la réception.'}</span>`}</div><div class="card"><dl class="dl q"><dt>Fournisseur</dt><dd>${o.fo}</dd><dt>Demande d’origine</dt><dd>${o.da||'—'}</dd><dt>Commandé</dt><dd>${sum(o,'c')}</dd><dt>Déjà reçu</dt><dd>${sum(o,'r')}</dd><dt>Reste à livrer</dt><dd>${sum(o,'c')-sum(o,'r')}</dd><dt>Bons de retour</dt><dd>${o.ret||0}</dd></dl></div><div><div class="card"><h2>Lignes à réceptionner</h2>${tbl(['Article','Commandé','Déjà reçu','Reçu aujourd’hui (BL)','Dont défectueux'],o.L.map((l,i)=>[l.a,l.c,l.r,`<input id="r${i}" type="number" min="0" value="0" ${w?'':'disabled'}>`,`<input id="x${i}" type="number" min="0" value="0" ${w?'':'disabled'}>`]),1)}<div class="pad">${w?`<div class="mut">Le stock n’est augmenté qu’une seule fois. Saisir plus que le reste à livrer signale une quantité en trop. Un écart (manquant, défectueux, en trop) ouvre un email au fournisseur et propose un bon de retour.</div>`:''}</div></div>${o.log&&o.log.length?`<div class="card"><h2>Historique des réceptions et échanges</h2><ol class="h pad" style="padding-left:34px">${o.log.map(x=>`<li>${esc(x)}</li>`).join('')}</ol></div>`:''}</div>`}

function recAn(o){return o.L.map((l,i)=>{const v=Math.max(+$('#r'+i).value||0,0),res=l.c-l.r,n=Math.min(v,res),x=Math.min(Math.max(+$('#x'+i).value||0,0),n);return{l,v,n,x,e:v-n,m:res-n}})}
const recT=a=>(a.m?`<span class="b wa">${a.m} manquant(s)</span>`:'')+(a.x?`<span class="b er">${a.x} défectueux</span>`:'')+(a.e?`<span class="b in">${a.e} en trop</span>`:''),recS=a=>[a.m?a.m+' manquant(s)':'',a.x?a.x+' défectueux':'',a.e?a.e+' en trop':''].filter(Boolean).join(', ');
function recv(id){const o=oc(id),A=recAn(o);if(!A.some(a=>a.v>0))return toast('Saisissez les quantités reçues');
if(!A.some(a=>a.x||a.e||a.m))return recOk(id,false);
const E=A.filter(a=>a.x||a.e||a.m),rt=A.some(a=>a.x||a.e),msg=`Bonjour,\n\nÀ la réception du bon de commande ${o.id}, nous constatons les écarts suivants :\n${E.map(a=>'- '+a.l.a+' : '+recS(a)).join('\n')}\n\nMerci de nous renvoyer les articles manquants ou de remplacement${A.some(a=>a.e)?' et de reprendre les articles en trop':''}.\n\nCordialement,\nLe magasin`;
modal(`<h3>Écarts constatés à la réception</h3><div class="info" style="margin:0 0 12px">⚠ Quantité reçue manquante, marchandise défectueuse ou en trop : le fournisseur doit être prévenu pour renvoyer ou reprendre.</div>${tbl(['Article','Écart constaté'],E.map(a=>[esc(a.l.a),recT(a)]),1)}<label>À</label><input value="${esc(o.fo)} (email du fournisseur)" disabled><label>Objet</label><input id="em2" value="${o.id} : écarts constatés à la réception"><label>Message</label><textarea id="em3" rows="7">${esc(msg)}</textarea>${rt?`<label class="rd" style="margin-top:10px"><input type="checkbox" id="em4" checked style="width:auto"> Établir un bon de retour (défectueux et excédent)</label>`:''}<div class="acts"><button class="btn" onclick="recOk('${id}',true)">Valider la réception et envoyer l’email</button><button class="btn s" onclick="closeM()">Annuler</button></div>`)}
function recOk(id,mail){const o=oc(id),A=recAn(o);o.log=o.log||[];o.rts=o.rts||[];let ret=0,ok=0;A.forEach(a=>{a.l.r+=a.n-a.x;ok+=a.n-a.x;ret+=a.x+a.e});
const bR=mail&&ret>0&&$('#em4')&&$('#em4').checked,sj=mail?$('#em2').value:'';
o.log.push('Réception validée : '+ok+' article(s) entrés en stock');
if(bR){const nb='BRT-0'+(31+D.bc.reduce((s,x)=>s+(x.rts||[]).length,0));o.rts.push(nb);o.ret+=ret;o.log.push(nb+' établi : '+ret+' article(s) à retourner')}
if(mail)o.log.push('Email envoyé à '+o.fo+' : '+sj);
o.st=sum(o,'r')>=sum(o,'c')?'rec':'part';toast(mail?'Réception validée · email envoyé au fournisseur'+(bR?' · bon de retour établi':''):'Réception validée · stock mis à jour');nav('br',id)}

const rcv=(o,a)=>o.L.filter(l=>l.a===a).reduce((s,l)=>s+l.r,0),fbl=f=>f.L.filter(l=>l.q>rcv(oc(f.bc),l.a)),ftt=f=>{const h=f.L.reduce((s,l)=>s+l.q*l.pu,0);return{h,t:Math.round(h*.2),c:Math.round(h*1.2)}},fst=f=>f.st==='paye'?bd('Payée','ok'):fbl(f).length?bd('Bloquée','er'):bd('Validée, à payer','wa');
let PEND=null;
function vFA(){return `<div class="card"><h2>Factures fournisseurs ${role==='fin'?`<button class="btn" onclick="nav('nfa')">+ Saisir une facture</button>`:''}</h2>${tbl(['N°','N° fournisseur','Commande','Fournisseur','Date','Total TTC','Statut',''],D.fa.map(f=>[f.id,esc(f.no),f.bc,oc(f.bc).fo,f.date,fmt(ftt(f).c),fst(f),`<button class="btn s" onclick="nav('ffa','${f.id}')">Voir la fiche</button>`]))}</div><div class="info">La facture est saisie à la réception de celle du fournisseur (jamais créée automatiquement). Une ligne facturée en quantité supérieure à la quantité reçue bloque la facture.</div>`}
function vNFa(){const o=oc(sel)||D.bc[0];sel=o.id;return `<div class="fm" style="max-width:860px"><h1>Saisir une facture fournisseur</h1><p class="mut">La facture n’est pas créée à la réception : saisissez celle envoyée par le fournisseur.</p><div class="card"><label>Bon de commande</label><select id="fb" onchange="sel=this.value;render()">${D.bc.map(x=>`<option value="${x.id}" ${x.id===o.id?'selected':''}>${x.id} · ${esc(x.obj)} · ${x.fo}</option>`).join('')}</select><div class="gr"><div><label>N° de facture du fournisseur</label><input id="fn"></div><div><label>Fournisseur</label><input value="${esc(o.fo)}" disabled></div><div><label>Date de facture</label><input id="fd" type="date"></div><div><label>Date d’échéance</label><input id="fe" type="date"></div></div><label>Lignes de facture</label>${tbl(['Article','Commandé','Reçu','Qté facturée','Prix unitaire HT (Ar)','Total HT'],o.L.map((l,i)=>[esc(l.a),l.c,l.r,`<input id="fq${i}" type="number" min="0" value="${l.c}" oninput="faT()">`,`<input id="fp${i}" type="number" min="0" oninput="faT()">`,`<span id="ft${i}">0 Ar</span>`]),1)}<div class="info" id="ftt">Total HT : 0 Ar · TVA 20 % : 0 Ar · Total TTC : 0 Ar</div><div class="acts"><button class="btn" onclick="faSub()">Valider la facture</button><button class="btn s" onclick="nav('fa')">Annuler</button></div></div></div>`}
function faT(){const o=oc(sel);let h=0;o.L.forEach((l,i)=>{const t=(+$('#fq'+i).value||0)*(+$('#fp'+i).value||0);h+=t;$('#ft'+i).textContent=fmt(t)});$('#ftt').textContent=`Total HT : ${fmt(h)} · TVA 20 % : ${fmt(Math.round(h*.2))} · Total TTC : ${fmt(Math.round(h*1.2))}`}
function faSub(){const o=oc(sel),g=i=>$('#'+i).value.trim(),d=x=>x.split('-').reverse().join('/');if(!g('fn')||!g('fd')||!g('fe'))return toast('N° de facture et dates obligatoires');
const L=o.L.map((l,i)=>({a:l.a,q:+g('fq'+i)||0,pu:+g('fp'+i)||0})).filter(l=>l.q>0);if(!L.length||L.some(l=>!l.pu))return toast('Renseignez les quantités et les prix unitaires');
PEND={id:'FA-0'+(312+D.fa.length-2),no:g('fn'),bc:o.id,date:d(g('fd')),ech:d(g('fe')),st:'att',log:[],L};const B=fbl(PEND);
if(!B.length){PEND.log.push('Facture saisie : conforme à la réception');D.fa.unshift(PEND);toast('Facture validée : paiement possible');return nav('ffa',PEND.id)}
const msg=`Bonjour,\n\nNous avons bien reçu votre facture ${PEND.no} relative au bon de commande ${o.id}. Elle n’est pas conforme à notre réception :\n${B.map(l=>'- '+l.a+' : facturé '+l.q+', reçu '+rcv(o,l.a)).join('\n')}\n\nLa facture est bloquée et ne peut pas être payée. Merci de nous livrer les articles manquants ou de nous envoyer une facture corrigée.\n\nCordialement,\nService Finance`;
modal(`<h3>Facture non conforme</h3><div class="info" style="margin:0 0 12px">⚠ La quantité facturée dépasse la quantité reçue. La facture sera enregistrée mais <b>bloquée</b> : elle n’est pas considérée comme valide et ne peut pas être payée.</div>${tbl(['Article','Facturé','Reçu','Écart'],B.map(l=>[esc(l.a),l.q,rcv(o,l.a),'+'+(l.q-rcv(o,l.a))]),1)}<label>À</label><input value="${esc(o.fo)} (email du fournisseur)" disabled><label>Objet</label><input id="fm2" value="Facture ${esc(PEND.no)} : non-conformité avec la réception"><label>Message</label><textarea id="fm3" rows="7">${esc(msg)}</textarea><div class="acts"><button class="btn" onclick="faSave()">Enregistrer la facture bloquée et envoyer l’email</button><button class="btn s" onclick="closeM()">Annuler</button></div>`)}
function faSave(){const f=PEND;f.log.push('Facture saisie : non conforme, bloquée','Email envoyé à '+oc(f.bc).fo+' : '+$('#fm2').value);D.fa.unshift(f);toast('Facture enregistrée et bloquée · email envoyé');nav('ffa',f.id)}
function faMail(id){const f=D.fa.find(x=>x.id===id);f.log.push('Relance envoyée à '+oc(f.bc).fo);toast('Relance envoyée au fournisseur');render()}
function faFix(id){const f=D.fa.find(x=>x.id===id);modal(`<h3>Facture corrigée par le fournisseur</h3><p class="mut">Saisissez les quantités de la nouvelle facture.</p>${tbl(['Article','Qté facturée','Reçu'],f.L.map((l,i)=>[esc(l.a),`<input id="cq${i}" type="number" min="0" value="${l.q}">`,rcv(oc(f.bc),l.a)]),1)}<div class="acts"><button class="btn" onclick="faFixOk('${id}')">Enregistrer la correction</button><button class="btn s" onclick="closeM()">Annuler</button></div>`)}
function faFixOk(id){const f=D.fa.find(x=>x.id===id);f.L.forEach((l,i)=>l.q=+$('#cq'+i).value||0);f.L=f.L.filter(l=>l.q>0);f.log.push('Facture corrigée par le fournisseur : nouveau rapprochement');toast(fbl(f).length?'Toujours non conforme : facture bloquée':'Facture conforme : paiement possible');render()}

function fiche(par,id,title,st,info,steps,cur,acts,extra){return `<div class="crumb"><a href="#" onclick="nav('${par}');return false">${MENU[par]}</a> › ${id}</div><div class="fh"><h1>${id} · ${title}</h1>${st}<span class="sp"></span><button class="btn s" onclick="nav('${par}')">← Retour à la liste</button></div><div class="abar"><b>Actions</b><span class="mut">· ${R[role].n}</span><span class="sp"></span>${acts||'<span class="mut">Aucune action pour ce rôle à ce statut.</span>'}</div><div class="g3"><div><div class="card"><h2>Informations</h2><dl class="dl">${info.map(i=>`<dt>${i[0]}</dt><dd>${i[1]}</dd>`).join('')}</dl></div>${extra||''}</div><div><div class="card"><h2>Statut courant</h2>${steps?`<ol class="st">${steps.map((s,i)=>`<li class="${i<cur?'d':i===cur?'c':''}">${s}</li>`).join('')}</ol>`:`<div class="pad">${st}</div>`}</div></div></div>`}

function fDA(){const d=dg(sel);if(!d)return vDA();const S={att:1,rej:1,stk:2,pro:3,pf:4,bc:5,dis:2},dm=role==='dem'&&d.dem===ME,mnt=daMnt(d);let a='';
if(role==='sup'&&d.st==='att')a=`<button class="btn ok" onclick="appr('${d.id}')">✓ Approuver</button><button class="btn d" onclick="rejM('${d.id}')">✕ Rejeter</button>`;
if(role==='ach'&&d.st==='stk')a=`<button class="btn" onclick="stk('${d.id}',1)">Articles en stock : distribuer</button><button class="btn s" onclick="stk('${d.id}',0)">Articles absents : consulter les fournisseurs</button>`;
if(dm&&d.st==='rej')a=`<button class="btn" onclick="editDA('${d.id}')">Corriger et resoumettre</button>`;
if(d.st==='pro'&&role==='ach')a=`<button class="btn" onclick="nav('off','${d.id}')">Voir les pro-forma</button>`;
if(d.st==='pf'&&['dem','ach','fin','dg'].includes(role)&&(role!=='dem'||dm))a=`<button class="btn" onclick="nav('off','${d.id}')">Ouvrir la comparaison des offres</button>`;
const info=[['Objet',esc(d.obj)],['Nb. d’articles',`${d.L.length} ligne(s) (${daQty(d)} unité(s))`],['Montant total estimé',`<b>${fmt(mnt)}</b>`],['Demandeur',d.dem],['Centre de coût',d.cc],['Date souhaitée',d.date],['Circuit de décision',mnt>LIM?'Choix par le DG (> 100 000 Ar)':'Choix par la Finance (≤ 100 000 Ar)']];
if(d.justif)info.push(['Justification',esc(d.justif)]);
if(d.mo)info.push(['Motif du rejet',`<span style="color:var(--er)">${esc(d.mo)}</span>`]);
const linesCard=`<div class="card"><h2>Lignes de la demande (${d.L.length})</h2>${tbl(['Article','Quantité','Prix unitaire estimé','Total estimé'],d.L.map(l=>[esc(l.a),l.q,fmt(l.pu),fmt(l.q*l.pu)]),1)}</div>`;
const ex=linesCard+(d.off.length?`<div class="card"><h2>Offres des fournisseurs</h2>${tbl(['Fournisseur','Prix total','Livraison','Paiement'],d.off.map(o=>[o.f,fmt(o.p),o.l+' j',o.y+' j']),1)}</div>`:'')+`<div class="card"><h2>Historique</h2><ol class="h pad" style="padding-left:34px">${d.h.map(x=>`<li>${esc(x)}</li>`).join('')}</ol></div>`;
return fiche('da',d.id,esc(d.obj),bd(...ST[d.st]),info,['Demande','Validation','Stock','Pro-forma','Choix','Bon de commande','Réception','Facture','Paiement'],S[d.st],a,ex)}

function fBC(){const o=oc(sel);if(!o)return vBC();const c=sum(o,'c'),r=sum(o,'r'),d=o.da&&dg(o.da);let a='';
if(role==='dem'||role==='ach')a+=`<button class="btn s" onclick="clm('${o.id}')">Faire une réclamation</button> `;
if(role==='rec'&&o.st!=='rec')a+=`<button class="btn" onclick="nav('br','${o.id}')">Réceptionner</button> `;
const f=D.fa.find(x=>x.bc===o.id);if(role==='fin')a+=f?`<button class="btn s" onclick="nav('ffa','${f.id}')">Voir la facture ${f.id}</button>`:`<button class="btn" onclick="nav('nfa','${o.id}')">Saisir la facture</button>`;
const cl=D.rc.filter(x=>x.bc===o.id);
const info=[['Objet',esc(o.obj)],['Fournisseur',o.fo],['Demande d’origine',d?`<a href="#" onclick="nav('fda','${d.id}');return false">${d.id}</a>`:'—'],['Commandé / reçu',c+' / '+r],['Reste à livrer',c-r],['Bons de retour',o.ret||0],['Réclamations',cl.length?cl.map(x=>x.id).join(', '):'Aucune']];
const ex=`<div class="card"><h2>Lignes de commande</h2>${tbl(['Article','Commandé','Reçu','Reste'],o.L.map(l=>[l.a,l.c,l.r,l.c-l.r]),1)}</div>`;
return fiche('bc',o.id,esc(o.obj),bd(...OS[o.st]),info,['BC lancé','Livraison','Réception','Facturation','Paiement'],{liv:1,part:2,rec:3}[o.st],a,ex)}

function fFA(){const f=D.fa.find(x=>x.id===sel);if(!f)return vFA();const o=oc(f.bc),B=fbl(f),T=ftt(f);let a='';
if(role==='fin'&&f.st==='att')a=B.length?`<span class="mut" style="flex:1">Paiement impossible : quantité facturée supérieure à la reçue.</span><button class="btn s" onclick="faMail('${f.id}')">Relancer le fournisseur</button><button class="btn" onclick="faFix('${f.id}')">Saisir la facture corrigée</button>`:`<button class="btn ok" onclick="pay('${f.id}')">✓ Organiser le paiement</button>`;
else if(B.length&&f.st==='att')a='<span class="mut">Facture bloquée : régularisation par réception ou facture corrigée.</span>';
const info=[['N° fournisseur',esc(f.no)],['Commande',`<a href="#" onclick="nav('fbc','${o.id}');return false">${o.id}</a>`],['Fournisseur',o.fo],['Date de facture',f.date],['Échéance',f.ech],['Total HT',fmt(T.h)],['TVA 20 %',fmt(T.t)],['Total TTC',`<b>${fmt(T.c)}</b>`]];
const ex=`<div class="card"><h2>Lignes de facture · rapprochement avec la réception</h2>${tbl(['Article','Facturé','Reçu','Écart','Prix unitaire','Total HT',''],f.L.map(l=>{const r=rcv(o,l.a),e=l.q-r;return [esc(l.a),l.q,r,e>0?`<b style="color:var(--er)">+${e}</b>`:'0',fmt(l.pu),fmt(l.q*l.pu),e>0?bd('Non conforme','er'):bd('Conforme','ok')]}),1)}</div><div class="card"><h2>Historique</h2><ol class="h pad" style="padding-left:34px">${f.log.map(x=>`<li>${esc(x)}</li>`).join('')}</ol></div>`;
return fiche('fa',f.id,'Facture '+esc(o.fo),fst(f),info,null,0,a,ex)}

function fRC(){const c=D.rc.find(x=>x.id===sel);if(!c)return vRC();const o=oc(c.bc);
const a=role==='ach'&&c.st!=='Traitée'?`<button class="btn" onclick="trt('${c.id}')">Marquer comme traitée avec le fournisseur</button>`:'';
return fiche('rc',c.id,'Réclamation '+c.t,bd(c.st||'Envoyée',c.st?'ok':'wa'),[['Commande',`<a href="#" onclick="nav('fbc','${o.id}');return false">${o.id}</a>`],['Fournisseur',o.fo],['Type',c.t],['Description',esc(c.d)],['Date d’envoi',c.date]],null,0,a)}

function rejM(id){modal(`<h3>Rejeter ${id}</h3><p class="mut">Le demandeur recevra ce motif.</p><label>Motif du rejet (obligatoire)</label><textarea id="mo" rows="3" autofocus></textarea><div class="acts"><button class="btn d" onclick="rej('${id}')">Confirmer le rejet</button><button class="btn s" onclick="closeM()">Annuler</button></div>`)}
function askR(fn,id){if(!document.querySelector('input[name=o]:checked'))return toast('Sélectionnez d’abord une offre');modal(`<h3>${fn==='pick'?'Valider le choix':'Enregistrer'}</h3><label>${fn==='sug'&&role==='dem'?'Raison (selon le délai dont vous avez besoin)':'Raison du choix (obligatoire)'}</label><textarea id="rz" rows="3" autofocus></textarea><div class="acts"><button class="btn" onclick="${fn}('${id}')">Confirmer</button><button class="btn s" onclick="closeM()">Annuler</button></div>`)}
function trt(id){D.rc.find(c=>c.id===id).st='Traitée';toast('Réclamation traitée');render()}
function pay(id){D.fa.find(f=>f.id===id).st='paye';toast('Paiement organisé selon les délais convenus');render()}
function vDr(){const A=[['Créer une demande d’achat multi-lignes','dem'],['Approuver ou rejeter une DA','sup'],['Vérifier le stock et distribuer','ach'],['Saisir les pro-forma','ach'],['Suggérer une offre','ach,fin'],['Sélectionner une offre selon le délai','dem'],['Voir les suggestions des autres','ach,fin,dg'],['Choisir l’offre ≤ 100 000 Ar','fin'],['Choisir l’offre > 100 000 Ar','dg'],['Voir la suggestion du système','dg'],['Réceptionner, BL = BR, bon de retour','rec'],['Faire une réclamation','dem'],['Rapprocher la facture et payer','fin']],K=Object.keys(R);
return `<div class="card"><h2>Rôles et droits (colonne du rôle actif en bleu)</h2>${tbl(['Action',...K.map(k=>R[k].n)],A.map(a=>[a[0],...K.map(k=>a[1].split(',').includes(k)?'✓':'')]),1).replace(/<td>(✓?)<\/td>/g,'<td class="c">$1</td>')}</div>`}
render();
</script>
</body>
</html>

# etape :
- liste les endpointe pour chqaue fonctionnalite : 
  - de la connexion
  - au paiement de facture
- me donne un tableau avec les colonnes : fonctionnalité, endpoint, méthode HTTP, paramètres, description .
