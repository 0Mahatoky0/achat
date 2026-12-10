package com.amary.erp.achat.service.impl;

import com.amary.erp.achat.dto.da.CreateDaRequest;
import com.amary.erp.achat.dto.da.DaResponse;
import com.amary.erp.achat.dto.da.DecisionDaRequest;
import com.amary.erp.achat.dto.da.UpdateDaRequest;
import com.amary.erp.achat.service.DemandeAchatService;
import java.util.List;
import org.springframework.stereotype.Service;

/** Squelette d'implémentation du service des demandes d'achat (R1, R13). */
@Service
public class DemandeAchatServiceImpl implements DemandeAchatService {

    @Override
    public DaResponse creerDa(CreateDaRequest request, Long demandeurId) {
        throw new UnsupportedOperationException("Non implémenté");
    }

    @Override
    public DaResponse modifierDa(Long daId, UpdateDaRequest request, Long demandeurId) {
        throw new UnsupportedOperationException("Non implémenté");
    }

    @Override
    public DaResponse soumettreDa(Long daId, Long demandeurId) {
        throw new UnsupportedOperationException("Non implémenté");
    }

    @Override
    public DaResponse deciderValidationHierarchique(Long daId, DecisionDaRequest request, Long valideurId) {
        throw new UnsupportedOperationException("Non implémenté");
    }

    @Override
    public DaResponse getDaById(Long daId) {
        throw new UnsupportedOperationException("Non implémenté");
    }

    @Override
    public List<DaResponse> listerDasParDemandeur(Long demandeurId) {
        throw new UnsupportedOperationException("Non implémenté");
    }

    @Override
    public List<DaResponse> listerDasEnAttenteValidation(Long superieurId) {
        throw new UnsupportedOperationException("Non implémenté");
    }

    @Override
    public List<DaResponse> listerDasApprouveesPourAchat() {
        throw new UnsupportedOperationException("Non implémenté");
    }

    @Override
    public void mettreAJourStatutDa(Long daId, String nouveauStatut, String motif, Long acteurId) {
        throw new UnsupportedOperationException("Non implémenté");
    }
}
