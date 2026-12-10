package com.amary.erp.achat.dto.da;

import java.time.Instant;

public record HistoriqueDecisionResponse(
        Long id,
        String acteurNom,
        String acteurRole,
        String action,
        String motif,
        Instant dateAction) {
}
