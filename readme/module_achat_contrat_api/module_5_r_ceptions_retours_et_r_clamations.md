# Module 5 : Réceptions (BR), Bons de Retour & Réclamations Fournisseur

Ce module couvre le contrôle `BL = BR` à la réception, la mise à jour unique du stock, la gestion des retours de marchandise (défectueux ou trop-perçu) et l'envoi de réclamations au fournisseur.

---

## Backend — Java (`record`)

```java
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record LigneReceptionInput(
    Long ligneBcId,
    BigDecimal quantiteBl,
    BigDecimal quantiteRecueBr,
    boolean conformeQualite,
    String remarqueEcart
) {}

public record CreateReceptionRequest(
    Long bcId,
    String referenceBl,
    List<LigneReceptionInput> lignes
) {}

public record LigneReceptionResponse(
    Long id,
    Long ligneBcId,
    Long articleId,
    String articleLibelle,
    BigDecimal quantiteCommandee,
    BigDecimal quantiteBl,
    BigDecimal quantiteRecueBr,
    BigDecimal resteALivrer,
    boolean conformeQualite,
    String remarqueEcart
) {}

public record ReceptionResponse(
    Long id,
    String referenceBr,
    Long bcId,
    String referenceBc,
    String referenceBl,
    String statut, // "BROUILLON" | "VALIDEE" | "ECART_SIGNALE"
    boolean stockMisAJour,
    Instant dateReception,
    Instant dateValidation,
    List<LigneReceptionResponse> lignes
) {}

public record LigneRetourInput(
    Long ligneReceptionId,
    BigDecimal quantiteRetournee,
    String motifRetour // "DEFECTUEUX" | "TROP_PERCU"
) {}

public record CreateBonRetourRequest(
    Long receptionId,
    String motifGlobal,
    List<LigneRetourInput> lignes
) {}

public record BonRetourResponse(
    Long id,
    String reference,
    Long receptionId,
    String referenceBr,
    Long bcId,
    BigDecimal impactFinancier,
    String statut, // "ENREGISTRE" | "VALIDE"
    String auteurNom,
    Instant dateCreation,
    List<LigneRetourInput> lignes
) {}

public record CreateReclamationRequest(
    Long bcId,
    Long receptionId,
    List<Long> ligneBcIds,
    String typeReclamation, // "DETERIORATION" | "MAUVAISE_QUALITE" | "AUTRE"
    String description
) {}

public record ReclamationResponse(
    Long id,
    String reference,
    Long bcId,
    Long receptionId,
    String typeReclamation,
    String description,
    boolean emailEnvoye,
    String statut, // "ENVOYEE" | "EN_COURS" | "RESOLUE"
    Instant dateCreation
) {}
```

---

## Frontend — TypeScript (`interface`)

```ts
export type MotifRetour = "DEFECTUEUX" | "TROP_PERCU";
export type TypeReclamation = "DETERIORATION" | "MAUVAISE_QUALITE" | "AUTRE";

export interface LigneReceptionInput {
  ligneBcId: number;
  quantiteBl: number;
  quantiteRecueBr: number;
  conformeQualite: boolean;
  remarqueEcart?: string;
}

export interface CreateReceptionRequest {
  bcId: number;
  referenceBl: string;
  lignes: LigneReceptionInput[];
}

export interface LigneReceptionResponse {
  id: number;
  ligneBcId: number;
  articleId: number;
  articleLibelle: string;
  quantiteCommandee: number;
  quantiteBl: number;
  quantiteRecueBr: number;
  resteALivrer: number;
  conformeQualite: boolean;
  remarqueEcart: string | null;
}

export interface ReceptionResponse {
  id: number;
  referenceBr: string;
  bcId: number;
  referenceBc: string;
  referenceBl: string;
  statut: "BROUILLON" | "VALIDEE" | "ECART_SIGNALE";
  stockMisAJour: boolean;
  dateReception: string;
  dateValidation: string | null;
  lignes: LigneReceptionResponse[];
}

export interface LigneRetourInput {
  ligneReceptionId: number;
  quantiteRetournee: number;
  motifRetour: MotifRetour;
}

export interface CreateBonRetourRequest {
  receptionId: number;
  motifGlobal: string;
  lignes: LigneRetourInput[];
}

export interface BonRetourResponse {
  id: number;
  reference: string;
  receptionId: number;
  referenceBr: string;
  bcId: number;
  impactFinancier: number;
  statut: "ENREGISTRE" | "VALIDE";
  auteurNom: string;
  dateCreation: string;
  lignes: LigneRetourInput[];
}

export interface CreateReclamationRequest {
  bcId: number;
  receptionId?: number;
  ligneBcIds: number[];
  typeReclamation: TypeReclamation;
  description: string;
}

export interface ReclamationResponse {
  id: number;
  reference: string;
  bcId: number;
  receptionId: number | null;
  typeReclamation: TypeReclamation;
  description: string;
  emailEnvoye: boolean;
  statut: "ENVOYEE" | "EN_COURS" | "RESOLUE";
  dateCreation: string;
}
```