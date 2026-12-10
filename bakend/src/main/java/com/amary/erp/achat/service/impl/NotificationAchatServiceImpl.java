package com.amary.erp.achat.service.impl;

import com.amary.erp.achat.dto.audit.NotificationAchatResponse;
import com.amary.erp.achat.service.NotificationAchatService;
import java.util.List;
import org.springframework.stereotype.Service;

/** Squelette d'implémentation de la diffusion des notifications d'achat. */
@Service
public class NotificationAchatServiceImpl implements NotificationAchatService {

    @Override
    public void notifierRoles(
            List<String> rolesDestinataires,
            String evenement,
            String message,
            String typeDocumentOrigine,
            Long documentOrigineId) {
        throw new UnsupportedOperationException("Non implémenté");
    }

    @Override
    public void notifierUtilisateur(
            Long utilisateurId,
            String evenement,
            String message,
            String typeDocumentOrigine,
            Long documentOrigineId) {
        throw new UnsupportedOperationException("Non implémenté");
    }

    @Override
    public List<NotificationAchatResponse> listerNotificationsUtilisateur(
            Long utilisateurId,
            boolean nonLuesUniquement) {
        throw new UnsupportedOperationException("Non implémenté");
    }

    @Override
    public void marquerCommeLue(Long notificationId, Long utilisateurId) {
        throw new UnsupportedOperationException("Non implémenté");
    }
}
