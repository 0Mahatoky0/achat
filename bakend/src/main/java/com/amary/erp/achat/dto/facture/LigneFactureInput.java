package com.amary.erp.achat.dto.facture;

import java.math.BigDecimal;

public record LigneFactureInput(
        Long ligneBcId,
        BigDecimal quantiteFacturee,
        BigDecimal prixUnitaireFacture) {
}
