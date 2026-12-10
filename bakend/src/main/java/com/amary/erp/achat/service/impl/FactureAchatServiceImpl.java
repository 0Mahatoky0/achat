package com.amary.erp.achat.service.impl;

import com.amary.erp.achat.dto.facture.CreateFactureRequest;
import com.amary.erp.achat.dto.facture.FactureResponse;
import com.amary.erp.achat.service.FactureAchatService;
import java.util.List;
import org.springframework.stereotype.Service;

/** Squelette d'implémentation du rapprochement des factures (R11). */
@Service
public class FactureAchatServiceImpl implements FactureAchatService {

    @Override
    public FactureResponse enregistrerFacture(CreateFactureRequest request, Long acteurFinanceId) {
        throw new UnsupportedOperationException("Non implémenté");
    }

    @Override
    public FactureResponse reevaluerBlocageFacture(Long factureId, Long acteurFinanceId) {
        throw new UnsupportedOperationException("Non implémenté");
    }

    @Override
    public FactureResponse getFactureById(Long factureId) {
        throw new UnsupportedOperationException("Non implémenté");
    }

    @Override
    public List<FactureResponse> listerFacturesBloquees() {
        throw new UnsupportedOperationException("Non implémenté");
    }

    @Override
    public List<FactureResponse> listerFacturesParBc(Long bcId) {
        throw new UnsupportedOperationException("Non implémenté");
    }

    @Override
    public void marquerFacturePayee(Long factureId) {
        throw new UnsupportedOperationException("Non implémenté");
    }
}
