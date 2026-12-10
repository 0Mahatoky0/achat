package com.amary.erp.achat.service;

import com.amary.erp.achat.dto.reception.BonRetourResponse;
import com.amary.erp.achat.dto.reception.CreateBonRetourRequest;
import java.util.List;

/**
 * Contrat de création et de validation des bons de retour.
 * Relier chaque retour à une réception et tracer son impact financier (R16).
 */
public interface RetourFournisseurService {

    BonRetourResponse creerBonRetour(CreateBonRetourRequest request, Long acteurId);

    BonRetourResponse validerBonRetour(Long bonRetourId, Long valideurId);

    List<BonRetourResponse> listerBonsRetourParReception(Long receptionId);
}
