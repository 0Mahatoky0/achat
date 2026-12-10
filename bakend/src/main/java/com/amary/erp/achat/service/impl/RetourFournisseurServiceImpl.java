package com.amary.erp.achat.service.impl;

import com.amary.erp.achat.dto.reception.BonRetourResponse;
import com.amary.erp.achat.dto.reception.CreateBonRetourRequest;
import com.amary.erp.achat.service.RetourFournisseurService;
import java.util.List;
import org.springframework.stereotype.Service;

/** Squelette d'implémentation des retours fournisseurs (R16). */
@Service
public class RetourFournisseurServiceImpl implements RetourFournisseurService {

    @Override
    public BonRetourResponse creerBonRetour(CreateBonRetourRequest request, Long acteurId) {
        throw new UnsupportedOperationException("Non implémenté");
    }

    @Override
    public BonRetourResponse validerBonRetour(Long bonRetourId, Long valideurId) {
        throw new UnsupportedOperationException("Non implémenté");
    }

    @Override
    public List<BonRetourResponse> listerBonsRetourParReception(Long receptionId) {
        throw new UnsupportedOperationException("Non implémenté");
    }
}
