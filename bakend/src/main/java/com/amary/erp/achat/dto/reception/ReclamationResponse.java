package com.amary.erp.achat.dto.reception;

import java.time.Instant;

public record ReclamationResponse(
        Long id,
        String reference,
        Long bcId,
        Long receptionId,
        String typeReclamation,
        String description,
        boolean emailEnvoye,
        String statut,
        Instant dateCreation) {
}
