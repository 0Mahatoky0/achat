package com.amary.erp.achat.dto.stock;

import java.math.BigDecimal;
import java.time.Instant;

public record DistributionStockResponse(
        Long distributionId,
        Long daId,
        Long articleId,
        BigDecimal quantiteDistribuee,
        BigDecimal stockRestant,
        Instant dateDistribution,
        String statutDa) {
}
