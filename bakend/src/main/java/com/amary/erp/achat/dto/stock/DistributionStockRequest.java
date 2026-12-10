package com.amary.erp.achat.dto.stock;

import java.math.BigDecimal;

public record DistributionStockRequest(
        Long daId,
        BigDecimal quantiteDistribuee,
        String commentaire) {
}
