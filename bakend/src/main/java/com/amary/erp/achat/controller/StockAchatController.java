package com.amary.erp.achat.controller;

import com.amary.erp.achat.dto.stock.DistributionStockRequest;
import com.amary.erp.achat.dto.stock.DistributionStockResponse;
import com.amary.erp.achat.dto.stock.VerificationStockResponse;
import com.amary.erp.achat.service.StockAchatService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Expose la vérification de disponibilité et la distribution interne des articles.
 * L'incrémentation après réception reste une opération interne, non exposée par HTTP.
 */
@RestController
@RequestMapping("/api/v1/achat/stock")
public class StockAchatController {

    private final StockAchatService stockAchatService;

    public StockAchatController(StockAchatService stockAchatService) {
        this.stockAchatService = stockAchatService;
    }

    /** Vérifie la disponibilité en stock des articles liés à la demande indiquée. */
    @GetMapping("/da/{daId}/verification")
    public ResponseEntity<VerificationStockResponse> verifierDisponibilite(@PathVariable Long daId) {
        return ResponseEntity.ok(stockAchatService.verifierDisponibilite(daId));
    }

    /** Distribue les quantités disponibles pour la demande et identifie l'acteur Achat. */
    @PostMapping("/distributions")
    public ResponseEntity<DistributionStockResponse> distribuerDepuisStock(
            @RequestBody DistributionStockRequest request,
            @RequestHeader("X-User-Id") Long acteurAchatId) {
        return ResponseEntity.ok(stockAchatService.distribuerDepuisStock(request, acteurAchatId));
    }
}
