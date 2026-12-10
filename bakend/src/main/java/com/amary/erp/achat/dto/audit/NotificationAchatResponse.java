package com.amary.erp.achat.dto.audit;

import java.time.Instant;

public record NotificationAchatResponse(
        Long id,
        String evenement,
        String message,
        String typeDocumentOrigine,
        Long documentOrigineId,
        boolean lue,
        Instant dateCreation) {
}
