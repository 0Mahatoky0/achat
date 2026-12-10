package com.amary.erp.achat.dto.proforma;

import java.time.Instant;

public record SuggestionOffreResponse(
        Long id,
        Long daId,
        Long proformaId,
        String fournisseurNom,
        String roleAvis,
        String auteurNom,
        String raison,
        Instant dateCreation) {
}
