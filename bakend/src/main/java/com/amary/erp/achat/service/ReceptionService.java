package com.amary.erp.achat.service;

import com.amary.erp.achat.dto.reception.CreateReceptionRequest;
import com.amary.erp.achat.dto.reception.ReceptionResponse;
import java.math.BigDecimal;
import java.util.List;

/**
 * Contrat de gestion et de validation des réceptions.
 * Contrôler BL = BR (R9) et coordonner une seule mise à jour du stock (R10).
 */
public interface ReceptionService {

    ReceptionResponse enregistrerBrouillonReception(CreateReceptionRequest request, Long receptionnaireId);

    ReceptionResponse validerReception(Long receptionId, Long receptionnaireId);

    ReceptionResponse getReceptionById(Long receptionId);

    List<ReceptionResponse> listerReceptionsParBc(Long bcId);

    BigDecimal getQuantiteTotaleRecueValideeParLigneBc(Long ligneBcId);
}
