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
