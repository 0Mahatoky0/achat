import type { ISODateTimeString } from '@/shared/types/common.types';

export type EvenementNotificationAchat =
  | 'DA_SOUMISE'
  | 'DA_APPROUVEE'
  | 'DA_REJETEE'
  | 'STOCK_DISPONIBLE'
  | 'PROFORMA_COMPARABLES'
  | 'CHOIX_EFFECTUE'
  | 'BC_LANCE'
  | 'RECEPTION_VALIDEE'
  | 'FACTURE_BLOQUEE'
  | 'RECLAMATION_ENVOYEE'
  | 'BON_RETOUR_ETABLI';

export type TypeDocumentOrigineAchat =
  | 'DA'
  | 'PROFORMA'
  | 'BC'
  | 'BR'
  | 'FACTURE'
  | 'RECLAMATION'
  | 'BON_RETOUR';

export interface NotificationAchatResponse {
  id: number;
  evenement: EvenementNotificationAchat;
  message: string;
  typeDocumentOrigine: TypeDocumentOrigineAchat;
  documentOrigineId: number;
  lue: boolean;
  dateCreation: ISODateTimeString;
}

export interface AuditLogAchatResponse {
  id: number;
  acteurNom: string;
  acteurRole: string;
  action: string;
  typeDocumentOrigine: TypeDocumentOrigineAchat;
  documentOrigineId: number;
  detailsJson: string;
  horodatage: ISODateTimeString;
}
