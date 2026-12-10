package com.amary.erp.achat.controller;

import com.amary.erp.achat.dto.audit.NotificationAchatResponse;
import com.amary.erp.achat.service.NotificationAchatService;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Expose la consultation des notifications et leur marquage comme lues.
 * L'émission des notifications est réservée aux appels internes des services métier.
 */
@RestController
@RequestMapping("/api/v1/achat/notifications")
public class NotificationAchatController {

    private final NotificationAchatService notificationAchatService;

    public NotificationAchatController(NotificationAchatService notificationAchatService) {
        this.notificationAchatService = notificationAchatService;
    }

    /** Liste les notifications d'un utilisateur, avec option pour ne récupérer que les non lues. */
    @GetMapping("/utilisateur/{utilisateurId}")
    public ResponseEntity<List<NotificationAchatResponse>> listerNotificationsUtilisateur(
            @PathVariable Long utilisateurId,
            @RequestParam(defaultValue = "false") boolean nonLuesUniquement) {
        return ResponseEntity.ok(
                notificationAchatService.listerNotificationsUtilisateur(utilisateurId, nonLuesUniquement));
    }

    /** Marque une notification comme lue pour l'utilisateur fourni dans l'en-tête. */
    @PatchMapping("/{notificationId}/lue")
    public ResponseEntity<Void> marquerCommeLue(
            @PathVariable Long notificationId,
            @RequestHeader("X-User-Id") Long utilisateurId) {
        notificationAchatService.marquerCommeLue(notificationId, utilisateurId);
        return ResponseEntity.noContent().build();
    }
}
