package com.amary.erp.achat.dto.da;

import java.math.BigDecimal;
import java.time.LocalDate;

public record CreateDaRequest(
        Long articleId,
        String besoin,
        String justification,
        BigDecimal quantite,
        LocalDate dateSouhaitee,
        Long centreCoutId) {
}
