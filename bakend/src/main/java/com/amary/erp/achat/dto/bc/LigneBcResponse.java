package com.amary.erp.achat.dto.bc;

import java.math.BigDecimal;

public record LigneBcResponse(
        Long id,
        Long articleId,
        String articleLibelle,
        BigDecimal quantiteCommandee,
        BigDecimal quantiteRecue,
        BigDecimal resteALivrer,
        BigDecimal prixUnitaire,
        BigDecimal montantLigne) {
}
