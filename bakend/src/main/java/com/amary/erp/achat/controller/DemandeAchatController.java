package com.amary.erp.achat.controller;

import com.amary.erp.achat.dto.da.CreateDaRequest;
import com.amary.erp.achat.dto.da.DaResponse;
import com.amary.erp.achat.dto.da.DecisionDaRequest;
import com.amary.erp.achat.dto.da.UpdateDaRequest;
import com.amary.erp.achat.service.DemandeAchatService;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Expose les opérations publiques sur les demandes d'achat.
 * Les règles de cycle de vie, d'autorisation et de traçabilité restent dans le service.
 */
@RestController
@RequestMapping("/api/v1/achat/demandes")
public class DemandeAchatController {

    private final DemandeAchatService demandeAchatService;

    public DemandeAchatController(DemandeAchatService demandeAchatService) {
        this.demandeAchatService = demandeAchatService;
    }

    /** Crée une demande d'achat pour le demandeur indiqué dans l'en-tête et renvoie la demande créée. */
    @PostMapping
    public ResponseEntity<DaResponse> creerDa(
            @RequestBody CreateDaRequest request,
            @RequestHeader("X-User-Id") Long demandeurId) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(demandeAchatService.creerDa(request, demandeurId));
    }

    /** Modifie une demande existante en transmettant au service son identifiant et son propriétaire. */
    @PutMapping("/{daId}")
    public ResponseEntity<DaResponse> modifierDa(
            @PathVariable Long daId,
            @RequestBody UpdateDaRequest request,
            @RequestHeader("X-User-Id") Long demandeurId) {
        return ResponseEntity.ok(demandeAchatService.modifierDa(daId, request, demandeurId));
    }

    /** Soumet la demande du demandeur afin de démarrer son circuit de validation. */
    @PostMapping("/{daId}/soumettre")
    public ResponseEntity<DaResponse> soumettreDa(
            @PathVariable Long daId,
            @RequestHeader("X-User-Id") Long demandeurId) {
        return ResponseEntity.ok(demandeAchatService.soumettreDa(daId, demandeurId));
    }

    /** Enregistre la décision hiérarchique et son motif sur la demande concernée. */
    @PostMapping("/{daId}/validation-hierarchique")
    public ResponseEntity<DaResponse> deciderValidationHierarchique(
            @PathVariable Long daId,
            @RequestBody DecisionDaRequest request,
            @RequestHeader("X-User-Id") Long valideurId) {
        return ResponseEntity.ok(
                demandeAchatService.deciderValidationHierarchique(daId, request, valideurId));
    }

    /** Retourne le détail d'une demande par son identifiant. */
    @GetMapping("/{daId}")
    public ResponseEntity<DaResponse> getDaById(@PathVariable Long daId) {
        return ResponseEntity.ok(demandeAchatService.getDaById(daId));
    }

    /** Liste les demandes appartenant au demandeur indiqué. */
    @GetMapping("/demandeur/{demandeurId}")
    public ResponseEntity<List<DaResponse>> listerDasParDemandeur(@PathVariable Long demandeurId) {
        return ResponseEntity.ok(demandeAchatService.listerDasParDemandeur(demandeurId));
    }

    /** Liste les demandes en attente de décision pour le supérieur indiqué. */
    @GetMapping("/en-attente-validation/{superieurId}")
    public ResponseEntity<List<DaResponse>> listerDasEnAttenteValidation(@PathVariable Long superieurId) {
        return ResponseEntity.ok(demandeAchatService.listerDasEnAttenteValidation(superieurId));
    }

    /** Liste les demandes approuvées et prêtes à être traitées par le service Achat. */
    @GetMapping("/approuvees-achat")
    public ResponseEntity<List<DaResponse>> listerDasApprouveesPourAchat() {
        return ResponseEntity.ok(demandeAchatService.listerDasApprouveesPourAchat());
    }
}
