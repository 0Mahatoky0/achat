package com.amary.erp.achat.dto.facture;

import java.time.LocalDate;
import java.util.List;

public record CreateFactureRequest(
        Long bcId,
        String numeroFactureFournisseur,
        LocalDate dateFacture,
        List<LigneFactureInput> lignes) {
}
