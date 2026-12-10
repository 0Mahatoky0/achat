package com.amary.erp.achat.service;

import com.amary.erp.achat.dto.stock.DistributionStockRequest;
import com.amary.erp.achat.dto.stock.DistributionStockResponse;
import com.amary.erp.achat.dto.stock.VerificationStockResponse;

/**
 * Contrat de vérification du stock et de distribution interne.
 * Respecter R2 et garantir l'incrémentation idempotente du stock (R10).
 */
public interface StockAchatService {

    VerificationStockResponse verifierDisponibilite(Long daId);

    DistributionStockResponse distribuerDepuisStock(DistributionStockRequest request, Long acteurAchatId);

    void incrementerStockSurReceptionValidee(Long receptionId, Long acteurId);
}
