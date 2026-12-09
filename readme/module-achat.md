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
