# Module 2 : Vérification Stock & Distribution Interne

Ce module permet au Service Achat de vérifier la disponibilité d'un article en magasin avant de lancer une consultation fournisseur, et de procéder à sa distribution directe le cas échéant.

---

## Backend — Java (`record`)

```java
import java.math.BigDecimal;
import java.time.Instant;

public record VerificationStockResponse(
    Long daId,
    Long articleId,
    String articleLibelle,
    boolean disponibleEnStock,
    BigDecimal quantiteDisponible,
    BigDecimal quantiteDemandee,
    String actionRecommandee // "DISTRIBUER_STOCK" | "CONSULTER_FOURNISSEURS"
) {}

public record DistributionStockRequest(
    Long daId,
    BigDecimal quantiteDistribuee,
    String commentaire
) {}

public record DistributionStockResponse(
    Long distributionId,
    Long daId,
    Long articleId,
    BigDecimal quantiteDistribuee,
    BigDecimal stockRestant,
    Instant dateDistribution,
    String statutDa // "CLOTUREE"
) {}
```

---

## Frontend — TypeScript (`interface`)

```ts
export interface VerificationStockResponse {
  daId: number;
  articleId: number;
  articleLibelle: string;
  disponibleEnStock: boolean;
  quantiteDisponible: number;
  quantiteDemandee: number;
  actionRecommandee: "DISTRIBUER_STOCK" | "CONSULTER_FOURNISSEURS";
}

export interface DistributionStockRequest {
  daId: number;
  quantiteDistribuee: number;
  commentaire?: string;
}

export interface DistributionStockResponse {
  distributionId: number;
  daId: number;
  articleId: number;
  quantiteDistribuee: number;
  stockRestant: number;
  dateDistribution: string;
  statutDa: "CLOTUREE";
}
```