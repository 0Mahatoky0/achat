package com.amary.erp.achat.dto.da;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public record DaResponse(
        Long id,
        String reference,
        Long demandeurId,
        String demandeurNom,
        Long articleId,
        String articleLibelle,
        String besoin,
        String justification,
        BigDecimal quantite,
        LocalDate dateSouhaitee,
        Long centreCoutId,
        String centreCoutLibelle,
        BigDecimal montantEstime,
        String statut,
        List<HistoriqueDecisionResponse> historique) {
}
