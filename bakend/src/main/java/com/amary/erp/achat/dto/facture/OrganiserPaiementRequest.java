package com.amary.erp.achat.dto.facture;

import java.time.LocalDate;

public record OrganiserPaiementRequest(
        Long factureId,
        String modePaiement,
        LocalDate datePaiementPrevue,
        String referencePiece) {
}
