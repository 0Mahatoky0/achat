package com.amary.erp.achat.controller;

import com.amary.erp.achat.dto.bc.BcResponse;
import com.amary.erp.achat.service.BonCommandeService;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Expose la consultation et le suivi des bons de commande.
 * La création du BC est orchestrée par l'arbitrage et n'est pas répétée ici.
 */
@RestController
@RequestMapping("/api/v1/achat/bons-commande")
public class BonCommandeController {

    private final BonCommandeService bonCommandeService;

    public BonCommandeController(BonCommandeService bonCommandeService) {
        this.bonCommandeService = bonCommandeService;
    }

    /** Retourne la liste des bons de commande accessibles au demandeur. */
    @GetMapping
    public ResponseEntity<List<BcResponse>> listerTousLesBcs() {
        return ResponseEntity.ok(bonCommandeService.listerTousLesBcs());
    }

    /** Retourne les bons de commande qui attendent encore une réception. */
    @GetMapping("/en-attente-reception")
    public ResponseEntity<List<BcResponse>> listerBcsEnAttenteReception() {
        return ResponseEntity.ok(bonCommandeService.listerBcsEnAttenteReception());
    }

    /** Retourne le détail et les lignes du bon de commande demandé. */
    @GetMapping("/{bcId}")
    public ResponseEntity<BcResponse> getBcById(@PathVariable Long bcId) {
        return ResponseEntity.ok(bonCommandeService.getBcById(bcId));
    }
}
