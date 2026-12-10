# Module 4 : Bons de Commande (BC)

Ce module représente l'engagement ferme envers le fournisseur après approbation (Finance ≤ 100 000 Ar ou DG > 100 000 Ar) et suit l'avancement des quantités reçues et du Reste À Livrer (RAL).

---

## Backend — Java (`record`)

```java
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record LigneBcResponse(
    Long id,
    Long articleId,
    String articleLibelle,
    BigDecimal quantiteCommandee,
    BigDecimal quantiteRecue,
    BigDecimal resteALivrer, // RAL
    BigDecimal prixUnitaire,
    BigDecimal montantLigne
) {}

public record BcResponse(
    Long id,
    String reference,
    Long daId,
    Long fournisseurId,
    String fournisseurNom,
    BigDecimal montantTotal,
    Integer delaiPaiementJours,
    String statut, // "LANCE" | "PARTIELLEMENT_RECU" | "RECEPTIONNE" | "CLOTURE"
    boolean engagementFerme, // true dès lancement
    String valideParNom,
    String valideParRole, // "FINANCE" | "DG"
    String motifDecision,
    Instant dateLancement,
    List<LigneBcResponse> lignes
) {}
```

---

## Frontend — TypeScript (`interface`)

```ts
export type BcStatut =
  | "LANCE"
  | "PARTIELLEMENT_RECU"
  | "RECEPTIONNE"
  | "CLOTURE";

export interface LigneBcResponse {
  id: number;
  articleId: number;
  articleLibelle: string;
  quantiteCommandee: number;
  quantiteRecue: number;
  resteALivrer: number;
  prixUnitaire: number;
  montantLigne: number;
}

export interface BcResponse {
  id: number;
  reference: string;
  daId: number;
  fournisseurId: number;
  fournisseurNom: string;
  montantTotal: number;
  delaiPaiementJours: number;
  statut: BcStatut;
  engagementFerme: boolean;
  valideParNom: string;
  valideParRole: "FINANCE" | "DG";
  motifDecision: string;
  dateLancement: string;
  lignes: LigneBcResponse[];
}
```