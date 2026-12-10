package com.amary.erp.achat.dto.reception;

import java.time.Instant;
import java.util.List;

public record ReceptionResponse(
        Long id,
        String referenceBr,
        Long bcId,
        String referenceBc,
        String referenceBl,
        String statut,
        boolean stockMisAJour,
        Instant dateReception,
        Instant dateValidation,
        List<LigneReceptionResponse> lignes) {
}
