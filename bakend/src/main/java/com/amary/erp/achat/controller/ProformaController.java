package com.amary.erp.achat.controller;

import com.amary.erp.achat.dto.proforma.CreateProformaRequest;
import com.amary.erp.achat.dto.proforma.ProformaOffreResponse;
import com.amary.erp.achat.service.ProformaService;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Expose la saisie, la suppression et la consultation des offres pro-forma.
 * Le service vérifie notamment le quorum fournisseur avant toute clôture métier.
 */
@RestController
@RequestMapping("/api/v1/achat/proformas")
public class ProformaController {

    private final ProformaService proformaService;

    public ProformaController(ProformaService proformaService) {
        this.proformaService = proformaService;
    }

    /** Enregistre une offre pro-forma et renvoie la ressource nouvellement créée. */
    @PostMapping
    public ResponseEntity<ProformaOffreResponse> enregistrerProforma(
            @RequestBody CreateProformaRequest request,
            @RequestHeader("X-User-Id") Long acteurAchatId) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(proformaService.enregistrerProforma(request, acteurAchatId));
    }

    /** Supprime l'offre indiquée si les règles métier autorisent encore sa suppression. */
    @DeleteMapping("/{proformaId}")
    public ResponseEntity<Void> supprimerProforma(
            @PathVariable Long proformaId,
            @RequestHeader("X-User-Id") Long acteurAchatId) {
        proformaService.supprimerProforma(proformaId, acteurAchatId);
        return ResponseEntity.noContent().build();
    }

    /** Retourne les offres pro-forma enregistrées pour une demande. */
    @GetMapping("/da/{daId}")
    public ResponseEntity<List<ProformaOffreResponse>> listerProformasParDa(@PathVariable Long daId) {
        return ResponseEntity.ok(proformaService.listerProformasParDa(daId));
    }

    /** Indique si le nombre minimal de fournisseurs distincts est atteint pour la demande. */
    @GetMapping("/da/{daId}/quorum")
    public ResponseEntity<Map<String, Boolean>> verifierQuorumFournisseurs(@PathVariable Long daId) {
        boolean quorumAtteint = proformaService.verifierQuorumFournisseurs(daId);
        return ResponseEntity.ok(Map.of("quorumAtteint", quorumAtteint));
    }
}
