import type { AuditLogAchatResponse, NotificationAchatResponse } from '../types/audit.types';
import { simulateRequest } from './mockRequest';
import { mockStore } from './mockStore';

const notificationPath = '/api/v1/achat/notifications';
const auditPath = '/api/v1/achat/audit';

export const notificationsApi = {
  listerUtilisateur(utilisateurId: number, nonLuesUniquement = false): Promise<NotificationAchatResponse[]> {
    return simulateRequest(`${notificationPath}/utilisateur/${utilisateurId}`, () =>
      mockStore.notifications.filter(
        (item) =>
          item.destinataireIds.includes(utilisateurId) &&
          (!nonLuesUniquement || !item.lue)
      )
    );
  },

  marquerLue(notificationId: number, utilisateurId: number): Promise<void> {
    return simulateRequest(`${notificationPath}/${notificationId}/lue`, () => {
      const notification = mockStore.notifications.find((item) => item.id === notificationId);
      if (!notification) {
        throw new Error(`Notification ${notificationId} introuvable.`);
      }
      if (!notification.destinataireIds.includes(utilisateurId)) {
        throw new Error('Cette notification ne vous est pas destinée.');
      }
      notification.lue = true;
    });
  }
};

export const auditApi = {
  listerLogs(typeDocumentOrigine?: string, acteurId?: number): Promise<AuditLogAchatResponse[]> {
    return simulateRequest(`${auditPath}/logs`, () =>
      mockStore.auditLogs.filter((log) => {
        const matchesDocument = !typeDocumentOrigine || log.typeDocumentOrigine === typeDocumentOrigine;
        const matchesActor = acteurId === undefined || log.acteurId === acteurId;
        return matchesDocument && matchesActor;
      })
    );
  },

  listerHistorique(typeDocumentOrigine: string, documentOrigineId: number): Promise<AuditLogAchatResponse[]> {
    return simulateRequest(
      `${auditPath}/historique?typeDocumentOrigine=${typeDocumentOrigine}&documentOrigineId=${documentOrigineId}`,
      () =>
        mockStore.auditLogs.filter(
          (log) =>
            log.typeDocumentOrigine === typeDocumentOrigine &&
            log.documentOrigineId === documentOrigineId
        )
    );
  }
};
