package com.amary.erp.achat.service;

import com.amary.erp.achat.dto.audit.NotificationAchatResponse;
import java.util.List;

/**
 * Contrat transversal de diffusion et de consultation des notifications du
 * processus d'achat.
 */
public interface NotificationAchatService {

    void notifierRoles(
            List<String> rolesDestinataires,
            String evenement,
            String message,
            String typeDocumentOrigine,
            Long documentOrigineId);

    void notifierUtilisateur(
            Long utilisateurId,
            String evenement,
            String message,
            String typeDocumentOrigine,
            Long documentOrigineId);

    List<NotificationAchatResponse> listerNotificationsUtilisateur(Long utilisateurId, boolean nonLuesUniquement);

    void marquerCommeLue(Long notificationId, Long utilisateurId);
}
