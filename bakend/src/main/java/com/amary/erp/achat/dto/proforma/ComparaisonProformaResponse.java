package com.amary.erp.achat.dto.proforma;

import java.math.BigDecimal;
import java.util.List;

public record ComparaisonProformaResponse(
        Long daId,
        BigDecimal seuilDgMontant,
        boolean approbationDgObligatoire,
        boolean budgetConfirmeFinance,
        List<ProformaOffreResponse> offres,
        List<SuggestionOffreResponse> suggestions,
        SuggestionSystemeDgResponse suggestionSystemeDg) {
}
