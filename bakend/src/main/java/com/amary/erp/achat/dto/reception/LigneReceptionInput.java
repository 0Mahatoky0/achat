package com.amary.erp.achat.dto.reception;

import java.math.BigDecimal;

public record LigneReceptionInput(
        Long ligneBcId,
        BigDecimal quantiteBl,
        BigDecimal quantiteRecueBr,
        boolean conformeQualite,
        String remarqueEcart) {
}
