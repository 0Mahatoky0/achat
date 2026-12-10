package com.amary.erp.achat.controller;

import com.amary.erp.achat.dto.reception.BonRetourResponse;
import com.amary.erp.achat.dto.reception.CreateBonRetourRequest;
import com.amary.erp.achat.service.RetourFournisseurService;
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
 * Expose la création, la validation et la consultation des bons de retour fournisseur.
 * Chaque retour doit rester rattaché à sa réception d'origine.
 */
@RestController
@RequestMapping("/api/v1/achat/bons-retour")
public class RetourFournisseurController {

    private final RetourFournisseurService retourFournisseurService;

    public RetourFournisseurController(RetourFournisseurService retourFournisseurService) {
        this.retourFournisseurService = retourFournisseurService;
    }

    /** Crée un bon de retour pour les articles concernés par une réception. */
    @PostMapping
    public ResponseEntity<BonRetourResponse> creerBonRetour(
            @RequestBody CreateBonRetourRequest request,
            @RequestHeader("X-User-Id") Long acteurId) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(retourFournisseurService.creerBonRetour(request, acteurId));
    }

    /** Valide le bon de retour indiqué et enregistre la décision de validation. */
    @PostMapping("/{bonRetourId}/valider")
    public ResponseEntity<BonRetourResponse> validerBonRetour(
            @PathVariable Long bonRetourId,
            @RequestHeader("X-User-Id") Long valideurId) {
        return ResponseEntity.ok(retourFournisseurService.validerBonRetour(bonRetourId, valideurId));
    }

    /** Liste les bons de retour rattachés à la réception indiquée. */
    @GetMapping("/reception/{receptionId}")
    public ResponseEntity<List<BonRetourResponse>> listerBonsRetourParReception(
            @PathVariable Long receptionId) {
        return ResponseEntity.ok(retourFournisseurService.listerBonsRetourParReception(receptionId));
    }
}
