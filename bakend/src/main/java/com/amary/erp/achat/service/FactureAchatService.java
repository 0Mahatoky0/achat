package com.amary.erp.achat.service;

import com.amary.erp.achat.dto.facture.CreateFactureRequest;
import com.amary.erp.achat.dto.facture.FactureResponse;
import java.util.List;

/**
 * Contrat de gestion et de rapprochement des factures fournisseurs.
 * Bloquer toute quantité facturée supérieure à la quantité reçue (R11).
 */
public interface FactureAchatService {

    FactureResponse enregistrerFacture(CreateFactureRequest request, Long acteurFinanceId);

    FactureResponse reevaluerBlocageFacture(Long factureId, Long acteurFinanceId);

    FactureResponse getFactureById(Long factureId);

    List<FactureResponse> listerFacturesBloquees();

    List<FactureResponse> listerFacturesParBc(Long bcId);

    void marquerFacturePayee(Long factureId);
}
