# Module 6 : Factures, Rapprochement (Blocage) & Paiements

Ce module gère la saisie des factures fournisseurs, le rapprochement automatique (`Facturé ≤ Reçu`) entraînant le blocage si la quantité facturée dépasse la réception, et l'organisation des paiements une fois la facture validée.

---

## Backend — Java (`record`)

```java
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public record LigneFactureInput(
    Long ligneBcId,
    BigDecimal quantiteFacturee,
    BigDecimal prixUnitaireFacture
) {}

public record CreateFactureRequest(
    Long bcId,
    String numeroFactureFournisseur,
    LocalDate dateFacture,
    List<LigneFactureInput> lignes
) {}

public record LigneFactureRapprochementResponse(
    Long ligneBcId,
    String articleLibelle,
    BigDecimal quantiteCommandee,
    BigDecimal quantiteRecue,
    BigDecimal quantiteFacturee,
    BigDecimal montantFactureLigne,
    boolean conformeReception,
    String motifBlocageLigne
) {}

public record FactureResponse(
    Long id,
    String numeroFactureFournisseur,
    Long bcId,
    String referenceBc,
    Long fournisseurId,
    String fournisseurNom,
    BigDecimal montantTotal,
    String statut, // "BLOQUEE" | "VALIDEE" | "PAYEE"
    boolean bloquee,
    String motifBlocage,
    LocalDate dateEcheancePaiement,
    Instant dateCreation,
    List<LigneFactureRapprochementResponse> lignes
) {}

public record OrganiserPaiementRequest(
    Long factureId,
    String modePaiement, // "VIREMENT" | "CHEQUE" | "ESPECES"
    LocalDate datePaiementPrevue,
    String referencePiece
) {}

public record PaiementResponse(
    Long id,
    Long factureId,
    String numeroFacture,
    BigDecimal montantPaye,
    String modePaiement,
    LocalDate datePaiementPrevue,
    String statut, // "PLANIFIE" | "EXECUTE"
    Instant dateCreation
) {}
```

---

## Frontend — TypeScript (`interface`)

```ts
export type FactureStatut = "BLOQUEE" | "VALIDEE" | "PAYEE";
export type ModePaiement = "VIREMENT" | "CHEQUE" | "ESPECES";

export interface LigneFactureInput {
  ligneBcId: number;
  quantiteFacturee: number;
  prixUnitaireFacture: number;
}

export interface CreateFactureRequest {
  bcId: number;
  numeroFactureFournisseur: string;
  dateFacture: string;
  lignes: LigneFactureInput[];
}

export interface LigneFactureRapprochementResponse {
  ligneBcId: number;
  articleLibelle: string;
  quantiteCommandee: number;
  quantiteRecue: number;
  quantiteFacturee: number;
  montantFactureLigne: number;
  conformeReception: boolean;
  motifBlocageLigne: string | null;
}

export interface FactureResponse {
  id: number;
  numeroFactureFournisseur: string;
  bcId: number;
  referenceBc: string;
  fournisseurId: number;
  fournisseurNom: string;
  montantTotal: number;
  statut: FactureStatut;
  bloquee: boolean;
  motifBlocage: string | null;
  dateEcheancePaiement: string;
  dateCreation: string;
  lignes: LigneFactureRapprochementResponse[];
}

export interface OrganiserPaiementRequest {
  factureId: number;
  modePaiement: ModePaiement;
  datePaiementPrevue: string;
  referencePiece?: string;
}

export interface PaiementResponse {
  id: number;
  factureId: number;
  numeroFacture: string;
  montantPaye: number;
  modePaiement: ModePaiement;
  datePaiementPrevue: string;
  statut: "PLANIFIE" | "EXECUTE";
  dateCreation: string;
}
```