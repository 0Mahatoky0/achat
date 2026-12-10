package com.amary.erp.achat.service.impl;

import com.amary.erp.achat.dto.facture.OrganiserPaiementRequest;
import com.amary.erp.achat.dto.facture.PaiementResponse;
import com.amary.erp.achat.service.PaiementAchatService;
import java.util.List;
import org.springframework.stereotype.Service;

/** Squelette d'implémentation de la planification et du suivi des paiements. */
@Service
public class PaiementAchatServiceImpl implements PaiementAchatService {

    @Override
    public PaiementResponse planifierPaiement(OrganiserPaiementRequest request, Long acteurFinanceId) {
        throw new UnsupportedOperationException("Non implémenté");
    }

    @Override
    public PaiementResponse executerPaiement(
            Long paiementId,
            String referenceTransaction,
            Long acteurFinanceId) {
        throw new UnsupportedOperationException("Non implémenté");
    }

    @Override
    public List<PaiementResponse> listerPaiementsParFacture(Long factureId) {
        throw new UnsupportedOperationException("Non implémenté");
    }
}
