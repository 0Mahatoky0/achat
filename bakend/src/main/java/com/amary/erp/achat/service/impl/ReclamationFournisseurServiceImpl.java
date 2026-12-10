package com.amary.erp.achat.service.impl;

import com.amary.erp.achat.dto.reception.CreateReclamationRequest;
import com.amary.erp.achat.dto.reception.ReclamationResponse;
import com.amary.erp.achat.service.ReclamationFournisseurService;
import java.util.List;
import org.springframework.stereotype.Service;

/** Squelette d'implémentation des réclamations fournisseurs et de leur suivi. */
@Service
public class ReclamationFournisseurServiceImpl implements ReclamationFournisseurService {

    @Override
    public CreateReclamationRequest preparerFormulaireReclamation(Long bcId, Long receptionId) {
        throw new UnsupportedOperationException("Non implémenté");
    }

    @Override
    public ReclamationResponse creerEtEnvoyerReclamation(
            CreateReclamationRequest request,
            Long demandeurId) {
        throw new UnsupportedOperationException("Non implémenté");
    }

    @Override
    public ReclamationResponse cloreReclamation(Long reclamationId, String noteResolution, Long acteurAchatId) {
        throw new UnsupportedOperationException("Non implémenté");
    }

    @Override
    public List<ReclamationResponse> listerReclamationsParBc(Long bcId) {
        throw new UnsupportedOperationException("Non implémenté");
    }
}
