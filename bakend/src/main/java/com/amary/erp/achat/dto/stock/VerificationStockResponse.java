package com.amary.erp.achat.dto.stock;

import java.math.BigDecimal;

public record VerificationStockResponse(
        Long daId,
        Long articleId,
        String articleLibelle,
        boolean disponibleEnStock,
        BigDecimal quantiteDisponible,
        BigDecimal quantiteDemandee,
        String actionRecommandee) {
}
