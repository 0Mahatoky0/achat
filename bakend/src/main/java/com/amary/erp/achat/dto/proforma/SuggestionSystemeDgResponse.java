package com.amary.erp.achat.dto.proforma;

import java.math.BigDecimal;

public record SuggestionSystemeDgResponse(
        Long daId,
        String critereChoisi,
        Long proformaSuggereId,
        String fournisseurSuggereNom,
        BigDecimal montantTotal,
        Integer delaiLivraisonJours,
        Integer delaiPaiementJours,
        String justificationRegle) {
}
