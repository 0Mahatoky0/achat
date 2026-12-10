package com.amary.erp.achat.dto.reception;

import java.math.BigDecimal;

public record LigneReceptionResponse(
        Long id,
        Long ligneBcId,
        Long articleId,
        String articleLibelle,
        BigDecimal quantiteCommandee,
        BigDecimal quantiteBl,
        BigDecimal quantiteRecueBr,
        BigDecimal resteALivrer,
        boolean conformeQualite,
        String remarqueEcart) {
}
