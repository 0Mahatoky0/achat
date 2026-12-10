package com.amary.erp.achat.dto.reception;

import java.util.List;

public record CreateBonRetourRequest(
        Long receptionId,
        String motifGlobal,
        List<LigneRetourInput> lignes) {
}
