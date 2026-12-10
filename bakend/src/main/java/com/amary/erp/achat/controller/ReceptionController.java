package com.amary.erp.achat.controller;

import com.amary.erp.achat.dto.reception.CreateReceptionRequest;
import com.amary.erp.achat.dto.reception.ReceptionResponse;
import com.amary.erp.achat.service.ReceptionService;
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
 * Expose l'enregistrement, la validation et la consultation des réceptions.
 * La validation doit contrôler les quantités et coordonner les mises à jour métier.
 */
@RestController
@RequestMapping("/api/v1/achat/receptions")
public class ReceptionController {

    private final ReceptionService receptionService;

    public ReceptionController(ReceptionService receptionService) {
        this.receptionService = receptionService;
    }

    /** Enregistre un brouillon de réception à partir du bon de commande et des lignes reçues. */
    @PostMapping
    public ResponseEntity<ReceptionResponse> enregistrerBrouillonReception(
            @RequestBody CreateReceptionRequest request,
            @RequestHeader("X-User-Id") Long receptionnaireId) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(receptionService.enregistrerBrouillonReception(request, receptionnaireId));
    }

    /** Valide la réception et demande au service d'appliquer les règles de réception et de stock. */
    @PostMapping("/{receptionId}/valider")
    public ResponseEntity<ReceptionResponse> validerReception(
            @PathVariable Long receptionId,
            @RequestHeader("X-User-Id") Long receptionnaireId) {
        return ResponseEntity.ok(receptionService.validerReception(receptionId, receptionnaireId));
    }

    /** Retourne une réception, ses informations de validation et ses lignes. */
    @GetMapping("/{receptionId}")
    public ResponseEntity<ReceptionResponse> getReceptionById(@PathVariable Long receptionId) {
        return ResponseEntity.ok(receptionService.getReceptionById(receptionId));
    }

    /** Liste l'historique des réceptions associées au bon de commande indiqué. */
    @GetMapping("/bc/{bcId}")
    public ResponseEntity<List<ReceptionResponse>> listerReceptionsParBc(@PathVariable Long bcId) {
        return ResponseEntity.ok(receptionService.listerReceptionsParBc(bcId));
    }
}
