package com.amary.erp.achat.service.impl;

import com.amary.erp.achat.dto.bc.BcResponse;
import com.amary.erp.achat.dto.proforma.ComparaisonProformaResponse;
import com.amary.erp.achat.dto.proforma.SuggestionOffreRequest;
import com.amary.erp.achat.dto.proforma.SuggestionOffreResponse;
import com.amary.erp.achat.dto.proforma.ValiderChoixOffreRequest;
import com.amary.erp.achat.service.ArbitrageAchatService;
import org.springframework.stereotype.Service;

/** Squelette d'implémentation de l'arbitrage et de la validation budgétaire (R5-R7, R15, R17). */
@Service
public class ArbitrageAchatServiceImpl implements ArbitrageAchatService {

    @Override
    public SuggestionOffreResponse enregistrerSuggestion(SuggestionOffreRequest request, Long acteurId) {
        throw new UnsupportedOperationException("Non implémenté");
    }

    @Override
    public void confirmerDisponibiliteBudgetaire(
            Long daId,
            boolean budgetDisponible,
            String commentaire,
            Long acteurFinanceId) {
        throw new UnsupportedOperationException("Non implémenté");
    }

    @Override
    public ComparaisonProformaResponse comparerOffres(Long daId, String critereDgOptionnel, String acteurRole) {
        throw new UnsupportedOperationException("Non implémenté");
    }

    @Override
    public BcResponse validerChoixEtLancerBc(
            ValiderChoixOffreRequest request,
            Long decideurId,
            String decideurRole) {
        throw new UnsupportedOperationException("Non implémenté");
    }
}
