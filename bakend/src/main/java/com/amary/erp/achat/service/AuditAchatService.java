package com.amary.erp.achat.service;

import com.amary.erp.achat.dto.audit.AuditLogAchatResponse;
import java.util.List;

/**
 * Contrat transversal de journalisation d'audit.
 * Conserver une trace autorisée, horodatée et immuable liée au document
 * d'origine (R12, R13, R14).
 */
public interface AuditAchatService {

    void tracerAction(
            Long acteurId,
            String acteurRole,
            String action,
            String typeDocumentOrigine,
            Long documentOrigineId,
            String detailsJson);

    List<AuditLogAchatResponse> consulterHistoriqueDocument(
            String typeDocumentOrigine,
            Long documentOrigineId);

    List<AuditLogAchatResponse> rechercherLogsAudit(String typeDocumentOrigine, Long acteurId);
}
