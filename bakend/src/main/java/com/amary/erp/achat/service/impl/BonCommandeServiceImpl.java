package com.amary.erp.achat.service.impl;

import com.amary.erp.achat.dto.bc.BcResponse;
import com.amary.erp.achat.service.BonCommandeService;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.stereotype.Service;

/** Squelette d'implémentation des bons de commande (R8). */
@Service
public class BonCommandeServiceImpl implements BonCommandeService {

    @Override
    public BcResponse genererEtLancerBc(
            Long daId,
            Long proformaRetenueId,
            Long decideurId,
            String decideurRole,
            String motifDecision) {
        throw new UnsupportedOperationException("Non implémenté");
    }

    @Override
    public BcResponse getBcById(Long bcId) {
        throw new UnsupportedOperationException("Non implémenté");
    }

    @Override
    public List<BcResponse> listerTousLesBcs() {
        throw new UnsupportedOperationException("Non implémenté");
    }

    @Override
    public List<BcResponse> listerBcsEnAttenteReception() {
        throw new UnsupportedOperationException("Non implémenté");
    }

    @Override
    public void enregistrerAvancementReception(Long ligneBcId, BigDecimal quantiteRecueSupplementaire) {
        throw new UnsupportedOperationException("Non implémenté");
    }
}
