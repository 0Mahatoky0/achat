# Module 1 : Demandes d'Achat (DA) & Validation Hiérarchique

Ce module gère la création, la soumission, la modification et la validation/rejet hiérarchique des demandes d'achat ainsi que leur historique de décision.

---

## Backend — Java (`record`)

```java
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public record CreateDaRequest(
    Long articleId,
    String besoin,
    String justification,
    BigDecimal quantite,
    LocalDate dateSouhaitee,
    Long centreCoutId
) {}

public record UpdateDaRequest(
    Long articleId,
    String besoin,
    String justification,
    BigDecimal quantite,
    LocalDate dateSouhaitee,
    Long centreCoutId
) {}

public record DecisionDaRequest(
    String statut, // "APPROUVEE" | "REJETEE"
    String motif
) {}

public record HistoriqueDecisionResponse(
    Long id,
    String acteurNom,
    String acteurRole,
    String action,
    String motif,
    Instant dateAction
) {}

public record DaResponse(
    Long id,
    String reference,
    Long demandeurId,
    String demandeurNom,
    Long articleId,
    String articleLibelle,
    String besoin,
    String justification,
    BigDecimal quantite,
    LocalDate dateSouhaitee,
    Long centreCoutId,
    String centreCoutLibelle,
    BigDecimal montantEstime,
    String statut, // "BROUILLON" | "SOUMISE" | "APPROUVEE" | "REJETEE" | "EN_STOCK" | "EN_CONSULTATION" | "CLOTUREE"
    List<HistoriqueDecisionResponse> historique
) {}
```

---

## Frontend — TypeScript (`interface`)

```ts
export type DaStatut =
  | "BROUILLON"
  | "SOUMISE"
  | "APPROUVEE"
  | "REJETEE"
  | "EN_STOCK"
  | "EN_CONSULTATION"
  | "CLOTUREE";

export interface CreateDaRequest {
  articleId: number;
  besoin: string;
  justification: string;
  quantite: number;
  dateSouhaitee: string; // ISO date YYYY-MM-DD
  centreCoutId: number;
}

export interface UpdateDaRequest extends CreateDaRequest {}

export interface DecisionDaRequest {
  statut: "APPROUVEE" | "REJETEE";
  motif?: string;
}

export interface HistoriqueDecisionResponse {
  id: number;
  acteurNom: string;
  acteurRole: string;
  action: string;
  motif: string | null;
  dateAction: string; // ISO timestamp
}

export interface DaResponse {
  id: number;
  reference: string;
  demandeurId: number;
  demandeurNom: string;
  articleId: number;
  articleLibelle: string;
  besoin: string;
  justification: string;
  quantite: number;
  dateSouhaitee: string;
  centreCoutId: number;
  centreCoutLibelle: string;
  montantEstime: number;
  statut: DaStatut;
  historique: HistoriqueDecisionResponse[];
}
```