package com.amary.erp.achat.dto.facture;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

public record PaiementResponse(
        Long id,
        Long factureId,
        String numeroFacture,
        BigDecimal montantPaye,
        String modePaiement,
        LocalDate datePaiementPrevue,
        String statut,
        Instant dateCreation) {
}
