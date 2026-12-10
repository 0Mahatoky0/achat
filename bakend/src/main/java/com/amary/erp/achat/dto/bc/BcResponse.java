package com.amary.erp.achat.dto.bc;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record BcResponse(
        Long id,
        String reference,
        Long daId,
        Long fournisseurId,
        String fournisseurNom,
        BigDecimal montantTotal,
        Integer delaiPaiementJours,
        String statut,
        boolean engagementFerme,
        String valideParNom,
        String valideParRole,
        String motifDecision,
        Instant dateLancement,
        List<LigneBcResponse> lignes) {
}
