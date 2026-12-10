package com.amary.erp.achat.dto.reception;

import java.math.BigDecimal;

public record LigneRetourInput(
        Long ligneReceptionId,
        BigDecimal quantiteRetournee,
        String motifRetour) {
}
