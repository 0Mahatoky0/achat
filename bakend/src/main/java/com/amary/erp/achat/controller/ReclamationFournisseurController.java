package com.amary.erp.achat.controller;

import com.amary.erp.achat.dto.reception.CreateReclamationRequest;
import com.amary.erp.achat.dto.reception.ReclamationResponse;
import com.amary.erp.achat.service.ReclamationFournisseurService;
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
 * Expose la préparation, l'envoi, la clôture et la consultation des réclamations.
 * L'envoi au fournisseur et la traçabilité sont délégués au service métier.
 */
@RestController
@RequestMapping("/api/v1/achat/reclamations")
public class ReclamationFournisseurController {

    private final ReclamationFournisseurService reclamationFournisseurService;

    public ReclamationFournisseurController(ReclamationFournisseurService reclamationFournisseurService) {
        this.reclamationFournisseurService = reclamationFournisseurService;
    }

    /** Prépare les données initiales du formulaire à partir du BC et, si fourni, de la réception. */
    @GetMapping("/formulaire")
    public ResponseEntity<CreateReclamationRequest> preparerFormulaireReclamation(
            @RequestParam Long bcId,
            @RequestParam(required = false) Long receptionId) {
        return ResponseEntity.ok(
                reclamationFournisseurService.preparerFormulaireReclamation(bcId, receptionId));
    }

    /** Crée la réclamation du demandeur et demande au service de l'envoyer au fournisseur. */
    @PostMapping
    public ResponseEntity<ReclamationResponse> creerEtEnvoyerReclamation(
            @RequestBody CreateReclamationRequest request,
            @RequestHeader("X-User-Id") Long demandeurId) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(reclamationFournisseurService.creerEtEnvoyerReclamation(request, demandeurId));
    }

    /** Clôture la réclamation en conservant la note de résolution et l'identité de l'acteur Achat. */
    @PostMapping("/{reclamationId}/cloturer")
    public ResponseEntity<ReclamationResponse> cloreReclamation(
            @PathVariable Long reclamationId,
            @RequestParam String noteResolution,
            @RequestHeader("X-User-Id") Long acteurAchatId) {
        return ResponseEntity.ok(
                reclamationFournisseurService.cloreReclamation(
                        reclamationId, noteResolution, acteurAchatId));
    }

    /** Liste les réclamations associées au bon de commande indiqué. */
    @GetMapping("/bc/{bcId}")
    public ResponseEntity<List<ReclamationResponse>> listerReclamationsParBc(@PathVariable Long bcId) {
        return ResponseEntity.ok(reclamationFournisseurService.listerReclamationsParBc(bcId));
    }
}
