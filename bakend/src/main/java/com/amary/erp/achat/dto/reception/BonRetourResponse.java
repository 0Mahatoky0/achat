package com.amary.erp.achat.dto.reception;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record BonRetourResponse(
        Long id,
        String reference,
        Long receptionId,
        String referenceBr,
        Long bcId,
        BigDecimal impactFinancier,
        String statut,
        String auteurNom,
        Instant dateCreation,
        List<LigneRetourInput> lignes) {
}
