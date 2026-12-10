package com.amary.erp.achat.controller;

import com.amary.erp.achat.dto.facture.CreateFactureRequest;
import com.amary.erp.achat.dto.facture.FactureResponse;
import com.amary.erp.achat.service.FactureAchatService;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Expose la saisie, le contrôle et la consultation des factures fournisseurs.
 * Le rapprochement commandé/reçu/facturé et le blocage sont gérés par le service.
 */
@RestController
@RequestMapping("/api/v1/achat/factures")
public class FactureAchatController {

    private final FactureAchatService factureAchatService;

    public FactureAchatController(FactureAchatService factureAchatService) {
        this.factureAchatService = factureAchatService;
    }

    /** Enregistre une facture reçue du fournisseur et renvoie son état de rapprochement. */
    @PostMapping
    public ResponseEntity<FactureResponse> enregistrerFacture(
            @RequestBody CreateFactureRequest request,
            @RequestHeader("X-User-Id") Long acteurFinanceId) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(factureAchatService.enregistrerFacture(request, acteurFinanceId));
    }

    /** Relance le contrôle de blocage après réception complémentaire ou correction fournisseur. */
    @PostMapping("/{factureId}/reevaluer-blocage")
    public ResponseEntity<FactureResponse> reevaluerBlocageFacture(
            @PathVariable Long factureId,
            @RequestHeader("X-User-Id") Long acteurFinanceId) {
        return ResponseEntity.ok(factureAchatService.reevaluerBlocageFacture(factureId, acteurFinanceId));
    }

    /** Retourne le détail de la facture et le résultat de son rapprochement. */
    @GetMapping("/{factureId}")
    public ResponseEntity<FactureResponse> getFactureById(@PathVariable Long factureId) {
        return ResponseEntity.ok(factureAchatService.getFactureById(factureId));
    }

    /** Liste les factures actuellement bloquées en attente de correction ou de réception. */
    @GetMapping("/bloquees")
    public ResponseEntity<List<FactureResponse>> listerFacturesBloquees() {
        return ResponseEntity.ok(factureAchatService.listerFacturesBloquees());
    }

    /** Liste les factures rattachées au bon de commande indiqué. */
    @GetMapping("/bc/{bcId}")
    public ResponseEntity<List<FactureResponse>> listerFacturesParBc(@PathVariable Long bcId) {
        return ResponseEntity.ok(factureAchatService.listerFacturesParBc(bcId));
    }
}
