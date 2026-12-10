package com.amary.erp.achat.service.impl;

import com.amary.erp.achat.dto.stock.DistributionStockRequest;
import com.amary.erp.achat.dto.stock.DistributionStockResponse;
import com.amary.erp.achat.dto.stock.VerificationStockResponse;
import com.amary.erp.achat.service.StockAchatService;
import org.springframework.stereotype.Service;

/** Squelette d'implémentation de la vérification et distribution du stock (R2, R10). */
@Service
public class StockAchatServiceImpl implements StockAchatService {

    @Override
    public VerificationStockResponse verifierDisponibilite(Long daId) {
        throw new UnsupportedOperationException("Non implémenté");
    }

    @Override
    public DistributionStockResponse distribuerDepuisStock(DistributionStockRequest request, Long acteurAchatId) {
        throw new UnsupportedOperationException("Non implémenté");
    }

    @Override
    public void incrementerStockSurReceptionValidee(Long receptionId, Long acteurId) {
        throw new UnsupportedOperationException("Non implémenté");
    }
}
