package com.amary.erp.achat.dto.reception;

import java.util.List;

public record CreateReceptionRequest(
        Long bcId,
        String referenceBl,
        List<LigneReceptionInput> lignes) {
}
