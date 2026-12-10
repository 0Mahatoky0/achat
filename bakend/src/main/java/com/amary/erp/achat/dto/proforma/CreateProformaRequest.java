package com.amary.erp.achat.dto.proforma;

import java.math.BigDecimal;

public record CreateProformaRequest(
        Long daId,
        Long fournisseurId,
        String referenceDevis,
        BigDecimal prixUnitaire,
        BigDecimal quantite,
        Integer delaiLivraisonJours,
        Integer delaiPaiementJours,
        String conditionsPaiement,
        String avantages) {
}
