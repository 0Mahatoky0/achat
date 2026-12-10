package com.amary.erp.achat.service;

import com.amary.erp.achat.dto.da.CreateDaRequest;
import com.amary.erp.achat.dto.da.DaResponse;
import com.amary.erp.achat.dto.da.DecisionDaRequest;
import com.amary.erp.achat.dto.da.UpdateDaRequest;
import java.util.List;

/**
 * Contrat de gestion du cycle de vie des demandes d'achat.
 * Respecter R1 et conserver les motifs et l'historique des décisions (R13).
 */
public interface DemandeAchatService {

    DaResponse creerDa(CreateDaRequest request, Long demandeurId);

    DaResponse modifierDa(Long daId, UpdateDaRequest request, Long demandeurId);

    DaResponse soumettreDa(Long daId, Long demandeurId);

    DaResponse deciderValidationHierarchique(Long daId, DecisionDaRequest request, Long valideurId);

    DaResponse getDaById(Long daId);

    List<DaResponse> listerDasParDemandeur(Long demandeurId);

    List<DaResponse> listerDasEnAttenteValidation(Long superieurId);

    List<DaResponse> listerDasApprouveesPourAchat();

    void mettreAJourStatutDa(Long daId, String nouveauStatut, String motif, Long acteurId);
}
