# Module 7 : Notifications & Journal d'Audit (Traçabilité)

Ce module transverse assure l'envoi des notifications métier aux acteurs concernés ainsi que la traçabilité complète (acteur, rôle, action, document d'origine et horodatage) de chaque action sensible.

---

## Backend — Java (`record`)

```java
import java.time.Instant;

public record NotificationAchatResponse(
    Long id,
    String evenement, // "DA_SOUMISE" | "DA_APPROUVEE" | "DA_REJETEE" | "STOCK_DISPONIBLE" | "PROFORMA_COMPARABLES" | "CHOIX_EFFECTUE" | "BC_LANCE" | "RECEPTION_VALIDEE" | "FACTURE_BLOQUEE" | "RECLAMATION_ENVOYEE" | "BON_RETOUR_ETABLI"
    String message,
    String typeDocumentOrigine, // "DA" | "PROFORMA" | "BC" | "BR" | "FACTURE" | "RECLAMATION" | "BON_RETOUR"
    Long documentOrigineId,
    boolean lue,
    Instant dateCreation
) {}

public record AuditLogAchatResponse(
    Long id,
    String acteurNom,
    String acteurRole,
    String action,
    String typeDocumentOrigine,
    Long documentOrigineId,
    String detailsJson,
    Instant horodatage
) {}
```

---

## Frontend — TypeScript (`interface`)

```ts
export type EvenementNotificationAchat =
  | "DA_SOUMISE"
  | "DA_APPROUVEE"
  | "DA_REJETEE"
  | "STOCK_DISPONIBLE"
  | "PROFORMA_COMPARABLES"
  | "CHOIX_EFFECTUE"
  | "BC_LANCE"
  | "RECEPTION_VALIDEE"
  | "FACTURE_BLOQUEE"
  | "RECLAMATION_ENVOYEE"
  | "BON_RETOUR_ETABLI";

export type TypeDocumentOrigineAchat =
  | "DA"
  | "PROFORMA"
  | "BC"
  | "BR"
  | "FACTURE"
  | "RECLAMATION"
  | "BON_RETOUR";

export interface NotificationAchatResponse {
  id: number;
  evenement: EvenementNotificationAchat;
  message: string;
  typeDocumentOrigine: TypeDocumentOrigineAchat;
  documentOrigineId: number;
  lue: boolean;
  dateCreation: string;
}

export interface AuditLogAchatResponse {
  id: number;
  acteurNom: string;
  acteurRole: string;
  action: string;
  typeDocumentOrigine: TypeDocumentOrigineAchat;
  documentOrigineId: number;
  detailsJson: string;
  horodatage: string;
}
```