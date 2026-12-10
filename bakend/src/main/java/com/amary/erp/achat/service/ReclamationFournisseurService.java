package com.amary.erp.achat.service;

import com.amary.erp.achat.dto.reception.CreateReclamationRequest;
import com.amary.erp.achat.dto.reception.ReclamationResponse;
import java.util.List;

/**
 * Contrat de gestion des réclamations fournisseurs liées aux commandes et
 * réceptions, avec suivi de l'envoi et de la résolution.
 */
public interface ReclamationFournisseurService {

    CreateReclamationRequest preparerFormulaireReclamation(Long bcId, Long receptionId);

    ReclamationResponse creerEtEnvoyerReclamation(CreateReclamationRequest request, Long demandeurId);

    ReclamationResponse cloreReclamation(Long reclamationId, String noteResolution, Long acteurAchatId);

    List<ReclamationResponse> listerReclamationsParBc(Long bcId);
}
