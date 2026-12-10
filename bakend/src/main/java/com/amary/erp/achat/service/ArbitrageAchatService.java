package com.amary.erp.achat.service;

import com.amary.erp.achat.dto.bc.BcResponse;
import com.amary.erp.achat.dto.proforma.ComparaisonProformaResponse;
import com.amary.erp.achat.dto.proforma.SuggestionOffreRequest;
import com.amary.erp.achat.dto.proforma.SuggestionOffreResponse;
import com.amary.erp.achat.dto.proforma.ValiderChoixOffreRequest;

/**
 * Contrat d'arbitrage des offres et de validation budgétaire.
 * Confirmer le budget avant engagement (R6), appliquer le seuil d'approbation
 * de 100 000 Ar (R5, R7) et réserver au DG la suggestion système (R17).
 */
public interface ArbitrageAchatService {

    SuggestionOffreResponse enregistrerSuggestion(SuggestionOffreRequest request, Long acteurId);

    void confirmerDisponibiliteBudgetaire(
            Long daId,
            boolean budgetDisponible,
            String commentaire,
            Long acteurFinanceId);

    ComparaisonProformaResponse comparerOffres(Long daId, String critereDgOptionnel, String acteurRole);

    BcResponse validerChoixEtLancerBc(
            ValiderChoixOffreRequest request,
            Long decideurId,
            String decideurRole);
}
