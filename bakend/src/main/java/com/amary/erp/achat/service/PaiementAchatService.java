package com.amary.erp.achat.service;

import com.amary.erp.achat.dto.facture.OrganiserPaiementRequest;
import com.amary.erp.achat.dto.facture.PaiementResponse;
import java.util.List;

/**
 * Contrat de planification et d'exécution des règlements fournisseurs.
 * Refuser le paiement des factures bloquées et respecter les délais convenus.
 */
public interface PaiementAchatService {

    PaiementResponse planifierPaiement(OrganiserPaiementRequest request, Long acteurFinanceId);

    PaiementResponse executerPaiement(Long paiementId, String referenceTransaction, Long acteurFinanceId);

    List<PaiementResponse> listerPaiementsParFacture(Long factureId);
}
