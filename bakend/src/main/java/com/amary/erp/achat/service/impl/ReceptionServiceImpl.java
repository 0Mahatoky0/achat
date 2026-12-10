package com.amary.erp.achat.service.impl;

import com.amary.erp.achat.dto.reception.CreateReceptionRequest;
import com.amary.erp.achat.dto.reception.ReceptionResponse;
import com.amary.erp.achat.service.ReceptionService;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.stereotype.Service;

/** Squelette d'implémentation des réceptions (R9, R10). */
@Service
public class ReceptionServiceImpl implements ReceptionService {

    @Override
    public ReceptionResponse enregistrerBrouillonReception(CreateReceptionRequest request, Long receptionnaireId) {
        throw new UnsupportedOperationException("Non implémenté");
    }

    @Override
    public ReceptionResponse validerReception(Long receptionId, Long receptionnaireId) {
        throw new UnsupportedOperationException("Non implémenté");
    }

    @Override
    public ReceptionResponse getReceptionById(Long receptionId) {
        throw new UnsupportedOperationException("Non implémenté");
    }

    @Override
    public List<ReceptionResponse> listerReceptionsParBc(Long bcId) {
        throw new UnsupportedOperationException("Non implémenté");
    }

    @Override
    public BigDecimal getQuantiteTotaleRecueValideeParLigneBc(Long ligneBcId) {
        throw new UnsupportedOperationException("Non implémenté");
    }
}
