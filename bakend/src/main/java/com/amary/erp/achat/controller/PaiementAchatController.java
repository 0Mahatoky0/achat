package com.amary.erp.achat.controller;

import com.amary.erp.achat.dto.facture.OrganiserPaiementRequest;
import com.amary.erp.achat.dto.facture.PaiementResponse;
import com.amary.erp.achat.service.PaiementAchatService;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Expose la planification, l'exécution et la consultation des paiements.
 * Le service doit refuser tout règlement d'une facture bloquée ou non validée.
 */
@RestController
@RequestMapping("/api/v1/achat/paiements")
public class PaiementAchatController {

    private final PaiementAchatService paiementAchatService;

    public PaiementAchatController(PaiementAchatService paiementAchatService) {
        this.paiementAchatService = paiementAchatService;
    }

    /** Planifie un règlement pour une facture selon les informations fournies par la Finance. */
    @PostMapping("/planifier")
    public ResponseEntity<PaiementResponse> planifierPaiement(
            @RequestBody OrganiserPaiementRequest request,
            @RequestHeader("X-User-Id") Long acteurFinanceId) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(paiementAchatService.planifierPaiement(request, acteurFinanceId));
    }

    /** Enregistre l'exécution d'un paiement avec sa référence de transaction. */
    @PostMapping("/{paiementId}/executer")
    public ResponseEntity<PaiementResponse> executerPaiement(
            @PathVariable Long paiementId,
            @RequestParam String referenceTransaction,
            @RequestHeader("X-User-Id") Long acteurFinanceId) {
        return ResponseEntity.ok(
                paiementAchatService.executerPaiement(paiementId, referenceTransaction, acteurFinanceId));
    }

    /** Liste les paiements planifiés ou exécutés pour la facture indiquée. */
    @GetMapping("/facture/{factureId}")
    public ResponseEntity<List<PaiementResponse>> listerPaiementsParFacture(@PathVariable Long factureId) {
        return ResponseEntity.ok(paiementAchatService.listerPaiementsParFacture(factureId));
    }
}
