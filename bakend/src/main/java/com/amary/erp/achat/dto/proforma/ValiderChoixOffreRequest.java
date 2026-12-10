package com.amary.erp.achat.dto.proforma;

public record ValiderChoixOffreRequest(
        Long daId,
        Long proformaId,
        String critereDg,
        String motifDecision) {
}
