# Module 3 : Pro-forma, Comparaison, Suggestions Motivées & Aide à la Décision (DG)

Ce module gère la saisie des pro-forma (minimum 3 fournisseurs), le calcul des KPI et écarts, les suggestions motivées (Achat, Finance, Demandeur), la suggestion système réservée exclusivement au DG et la validation finale du choix.

---

## Backend — Java (`record`)

```java
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record CreateProformaRequest(
    Long daId,
    Long fournisseurId,
    String referenceDevis,
    BigDecimal prixUnitaire,
    BigDecimal quantite,
    Integer delaiLivraisonJours,
    Integer delaiPaiementJours,
    String conditionsPaiement,
    String avantages
) {}

public record ProformaOffreResponse(
    Long id,
    Long fournisseurId,
    String fournisseurNom,
    String referenceDevis,
    BigDecimal prixUnitaire,
    BigDecimal quantite,
    BigDecimal montantTotal,
    Integer delaiLivraisonJours,
    Integer delaiPaiementJours,
    String conditionsPaiement,
    String avantages,
    BigDecimal ecartPrixUnitaire,
    BigDecimal ecartPrixTotal,
    BigDecimal ecartPourcentagePrix,
    Integer ecartDelaiLivraisonJours,
    Integer ecartDelaiPaiementJours
) {}

public record SuggestionOffreRequest(
    Long daId,
    Long proformaId,
    String roleAvis, // "ACHAT" | "FINANCE" | "DEMANDEUR"
    String raison
) {}

public record SuggestionOffreResponse(
    Long id,
    Long daId,
    Long proformaId,
    String fournisseurNom,
    String roleAvis,
    String auteurNom,
    String raison,
    Instant dateCreation
) {}

public record SuggestionSystemeDgResponse(
    Long daId,
    String critereChoisi, // "PRIX" | "DELAI_LIVRAISON" | "DELAI_PAIEMENT"
    Long proformaSuggereId,
    String fournisseurSuggereNom,
    BigDecimal montantTotal,
    Integer delaiLivraisonJours,
    Integer delaiPaiementJours,
    String justificationRegle
) {}

public record ComparaisonProformaResponse(
    Long daId,
    BigDecimal seuilDgMontant, // 100000
    boolean approbationDgObligatoire, // montant > 100000
    boolean budgetConfirmeFinance,
    List<ProformaOffreResponse> offres,
    List<SuggestionOffreResponse> suggestions,
    SuggestionSystemeDgResponse suggestionSystemeDg // null si l'appelant n'est pas le DG
) {}

public record ValiderChoixOffreRequest(
    Long daId,
    Long proformaId,
    String critereDg, // optionnel: "PRIX" | "DELAI_LIVRAISON" | "DELAI_PAIEMENT"
    String motifDecision
) {}
```

---

## Frontend — TypeScript (`interface`)

```ts
export type RoleSuggestionAchat = "ACHAT" | "FINANCE" | "DEMANDEUR";
export type CritereArbitrageDg = "PRIX" | "DELAI_LIVRAISON" | "DELAI_PAIEMENT";

export interface CreateProformaRequest {
  daId: number;
  fournisseurId: number;
  referenceDevis: string;
  prixUnitaire: number;
  quantite: number;
  delaiLivraisonJours: number;
  delaiPaiementJours: number;
  conditionsPaiement: string;
  avantages?: string;
}

export interface ProformaOffreResponse {
  id: number;
  fournisseurId: number;
  fournisseurNom: string;
  referenceDevis: string;
  prixUnitaire: number;
  quantite: number;
  montantTotal: number;
  delaiLivraisonJours: number;
  delaiPaiementJours: number;
  conditionsPaiement: string;
  avantages: string | null;
  ecartPrixUnitaire: number;
  ecartPrixTotal: number;
  ecartPourcentagePrix: number;
  ecartDelaiLivraisonJours: number;
  ecartDelaiPaiementJours: number;
}

export interface SuggestionOffreRequest {
  daId: number;
  proformaId: number;
  roleAvis: RoleSuggestionAchat;
  raison: string;
}

export interface SuggestionOffreResponse {
  id: number;
  daId: number;
  proformaId: number;
  fournisseurNom: string;
  roleAvis: RoleSuggestionAchat;
  auteurNom: string;
  raison: string;
  dateCreation: string;
}

export interface SuggestionSystemeDgResponse {
  daId: number;
  critereChoisi: CritereArbitrageDg;
  proformaSuggereId: number;
  fournisseurSuggereNom: string;
  montantTotal: number;
  delaiLivraisonJours: number;
  delaiPaiementJours: number;
  justificationRegle: string;
}

export interface ComparaisonProformaResponse {
  daId: number;
  seuilDgMontant: number;
  approbationDgObligatoire: boolean;
  budgetConfirmeFinance: boolean;
  offres: ProformaOffreResponse[];
  suggestions: SuggestionOffreResponse[];
  suggestionSystemeDg?: SuggestionSystemeDgResponse | null;
}

export interface ValiderChoixOffreRequest {
  daId: number;
  proformaId: number;
  critereDg?: CritereArbitrageDg;
  motifDecision: string;
}
```