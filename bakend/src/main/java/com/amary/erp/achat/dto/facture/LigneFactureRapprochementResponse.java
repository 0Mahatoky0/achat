package com.amary.erp.achat.dto.facture;

import java.math.BigDecimal;

public record LigneFactureRapprochementResponse(
        Long ligneBcId,
        String articleLibelle,
        BigDecimal quantiteCommandee,
        BigDecimal quantiteRecue,
        BigDecimal quantiteFacturee,
        BigDecimal montantFactureLigne,
        boolean conformeReception,
        String motifBlocageLigne) {
}
