package com.amary.erp.achat.dto.proforma;

public record SuggestionOffreRequest(
        Long daId,
        Long proformaId,
        String roleAvis,
        String raison) {
}
