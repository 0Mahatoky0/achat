package com.amary.erp.achat.dto.facture;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public record FactureResponse(
        Long id,
        String numeroFactureFournisseur,
        LocalDate dateFacture,
        Long bcId,
        String referenceBc,
        Long fournisseurId,
        String fournisseurNom,
        BigDecimal montantTotal,
        String statut,
        boolean bloquee,
        String motifBlocage,
        LocalDate dateEcheancePaiement,
        Instant dateCreation,
        List<LigneFactureRapprochementResponse> lignes) {
}
