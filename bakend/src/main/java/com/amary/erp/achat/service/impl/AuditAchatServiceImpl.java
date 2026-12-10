package com.amary.erp.achat.service.impl;

import com.amary.erp.achat.dto.audit.AuditLogAchatResponse;
import com.amary.erp.achat.service.AuditAchatService;
import java.util.List;
import org.springframework.stereotype.Service;

/** Squelette d'implémentation de l'audit transversal (R12, R13, R14). */
@Service
public class AuditAchatServiceImpl implements AuditAchatService {

    @Override
    public void tracerAction(
            Long acteurId,
            String acteurRole,
            String action,
            String typeDocumentOrigine,
            Long documentOrigineId,
            String detailsJson) {
        throw new UnsupportedOperationException("Non implémenté");
    }

    @Override
    public List<AuditLogAchatResponse> consulterHistoriqueDocument(
            String typeDocumentOrigine,
            Long documentOrigineId) {
        throw new UnsupportedOperationException("Non implémenté");
    }

    @Override
    public List<AuditLogAchatResponse> rechercherLogsAudit(String typeDocumentOrigine, Long acteurId) {
        throw new UnsupportedOperationException("Non implémenté");
    }
}
