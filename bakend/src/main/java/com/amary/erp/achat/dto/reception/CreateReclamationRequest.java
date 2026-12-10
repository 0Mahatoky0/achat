package com.amary.erp.achat.dto.reception;

import java.util.List;

public record CreateReclamationRequest(
        Long bcId,
        Long receptionId,
        List<Long> ligneBcIds,
        String typeReclamation,
        String description) {
}
