package com.amary.erp.achat.dto.audit;

import java.time.Instant;

public record AuditLogAchatResponse(
        Long id,
        String acteurNom,
        String acteurRole,
        String action,
        String typeDocumentOrigine,
        Long documentOrigineId,
        String detailsJson,
        Instant horodatage) {
}
