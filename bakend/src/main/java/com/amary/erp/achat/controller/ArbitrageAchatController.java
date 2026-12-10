package com.amary.erp.achat.controller;

import com.amary.erp.achat.dto.bc.BcResponse;
import com.amary.erp.achat.dto.proforma.ComparaisonProformaResponse;
import com.amary.erp.achat.dto.proforma.SuggestionOffreRequest;
import com.amary.erp.achat.dto.proforma.SuggestionOffreResponse;
import com.amary.erp.achat.dto.proforma.ValiderChoixOffreRequest;
import com.amary.erp.achat.service.ArbitrageAchatService;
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
 * Expose les suggestions, la confirmation budgétaire, la comparaison et le choix final.
 * Les règles de seuil et de visibilité de la suggestion système sont appliquées par le service.
 */
@RestController
@RequestMapping("/api/v1/achat/arbitrage")
public class ArbitrageAchatController {

    private final ArbitrageAchatService arbitrageAchatService;

    public ArbitrageAchatController(ArbitrageAchatService arbitrageAchatService) {
        this.arbitrageAchatService = arbitrageAchatService;
    }

    /** Enregistre la suggestion motivée d'un acteur pour une offre donnée. */
    @PostMapping("/suggestions")
    public ResponseEntity<SuggestionOffreResponse> enregistrerSuggestion(
            @RequestBody SuggestionOffreRequest request,
            @RequestHeader("X-User-Id") Long acteurId) {
        return ResponseEntity.ok(arbitrageAchatService.enregistrerSuggestion(request, acteurId));
    }

    /** Enregistre la confirmation ou le refus de disponibilité budgétaire de la Finance. */
    @PostMapping("/da/{daId}/budget")
    public ResponseEntity<Void> confirmerDisponibiliteBudgetaire(
            @PathVariable Long daId,
            @RequestParam boolean budgetDisponible,
            @RequestParam(required = false) String commentaire,
            @RequestHeader("X-User-Id") Long acteurFinanceId) {
        arbitrageAchatService.confirmerDisponibiliteBudgetaire(
                daId, budgetDisponible, commentaire, acteurFinanceId);
        return ResponseEntity.ok().build();
    }

    /** Retourne la comparaison des offres et réserve la suggestion système au rôle DG. */
    @GetMapping("/da/{daId}/comparaison")
    public ResponseEntity<ComparaisonProformaResponse> comparerOffres(
            @PathVariable Long daId,
            @RequestParam(required = false) String critereDg,
            @RequestHeader("X-User-Role") String acteurRole) {
        return ResponseEntity.ok(arbitrageAchatService.comparerOffres(daId, critereDg, acteurRole));
    }

    /** Valide le choix final et déclenche la création et le lancement du bon de commande. */
    @PostMapping("/valider-et-lancer-bc")
    public ResponseEntity<BcResponse> validerChoixEtLancerBc(
            @RequestBody ValiderChoixOffreRequest request,
            @RequestHeader("X-User-Id") Long decideurId,
            @RequestHeader("X-User-Role") String decideurRole) {
        return ResponseEntity.ok(
                arbitrageAchatService.validerChoixEtLancerBc(request, decideurId, decideurRole));
    }
}
