package com.amary.erp.achat.service;

import com.amary.erp.achat.dto.proforma.CreateProformaRequest;
import com.amary.erp.achat.dto.proforma.ProformaOffreResponse;
import java.util.List;

/**
 * Contrat de gestion des pro-forma et des consultations fournisseurs.
 * Respecter le quorum minimal de trois fournisseurs (R3) et les comparaisons
 * prévues par R4.
 */
public interface ProformaService {

    ProformaOffreResponse enregistrerProforma(CreateProformaRequest request, Long acteurAchatId);

    void supprimerProforma(Long proformaId, Long acteurAchatId);

    List<ProformaOffreResponse> listerProformasParDa(Long daId);

    boolean verifierQuorumFournisseurs(Long daId);
}
