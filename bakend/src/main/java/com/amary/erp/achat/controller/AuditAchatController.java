package com.amary.erp.achat.controller;

import com.amary.erp.achat.dto.audit.AuditLogAchatResponse;
import com.amary.erp.achat.service.AuditAchatService;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * Expose uniquement la consultation des journaux d'audit.
 * La création des traces reste une opération interne aux services métier.
 */
@RestController
@RequestMapping("/api/v1/achat/audit")
public class AuditAchatController {

    private final AuditAchatService auditAchatService;

    public AuditAchatController(AuditAchatService auditAchatService) {
        this.auditAchatService = auditAchatService;
    }

    /** Retourne l'historique d'audit du document d'origine identifié par son type et son identifiant. */
    @GetMapping("/historique")
    public ResponseEntity<List<AuditLogAchatResponse>> consulterHistoriqueDocument(
            @RequestParam String typeDocumentOrigine,
            @RequestParam Long documentOrigineId) {
        return ResponseEntity.ok(
                auditAchatService.consulterHistoriqueDocument(typeDocumentOrigine, documentOrigineId));
    }

    /** Recherche des traces d'audit, avec filtrage facultatif par document et/ou acteur. */
    @GetMapping("/logs")
    public ResponseEntity<List<AuditLogAchatResponse>> rechercherLogsAudit(
            @RequestParam(required = false) String typeDocumentOrigine,
            @RequestParam(required = false) Long acteurId) {
        return ResponseEntity.ok(auditAchatService.rechercherLogsAudit(typeDocumentOrigine, acteurId));
    }
}
