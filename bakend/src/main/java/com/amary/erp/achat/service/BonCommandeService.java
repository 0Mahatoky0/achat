package com.amary.erp.achat.service;

import com.amary.erp.achat.dto.bc.BcResponse;
import java.math.BigDecimal;
import java.util.List;

/**
 * Contrat de génération et de suivi des bons de commande.
 * Un BC lancé constitue un engagement ferme et irréversible (R8).
 */
public interface BonCommandeService {

    BcResponse genererEtLancerBc(
            Long daId,
            Long proformaRetenueId,
            Long decideurId,
            String decideurRole,
            String motifDecision);

    BcResponse getBcById(Long bcId);

    List<BcResponse> listerTousLesBcs();

    List<BcResponse> listerBcsEnAttenteReception();

    void enregistrerAvancementReception(Long ligneBcId, BigDecimal quantiteRecueSupplementaire);
}
