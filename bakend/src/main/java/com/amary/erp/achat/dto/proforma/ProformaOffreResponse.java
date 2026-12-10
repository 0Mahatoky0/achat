package com.amary.erp.achat.dto.proforma;

import java.math.BigDecimal;

public record ProformaOffreResponse(
        Long id,
        Long fournisseurId,
        String fournisseurNom,
        String referenceDevis,
        BigDecimal prixUnitaire,
        BigDecimal quantite,
        BigDecimal montantTotal,
        Integer delaiLivraisonJours,
        Integer delaiPaiementJours,
        String conditionsPaiement,
        String avantages,
        BigDecimal ecartPrixUnitaire,
        BigDecimal ecartPrixTotal,
        BigDecimal ecartPourcentagePrix,
        Integer ecartDelaiLivraisonJours,
        Integer ecartDelaiPaiementJours) {
}
