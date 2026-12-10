package com.amary.erp.achat.service.impl;

import com.amary.erp.achat.dto.proforma.CreateProformaRequest;
import com.amary.erp.achat.dto.proforma.ProformaOffreResponse;
import com.amary.erp.achat.service.ProformaService;
import java.util.List;
import org.springframework.stereotype.Service;

/** Squelette d'implémentation des pro-forma et consultations (R3, R4). */
@Service
public class ProformaServiceImpl implements ProformaService {

    @Override
    public ProformaOffreResponse enregistrerProforma(CreateProformaRequest request, Long acteurAchatId) {
        throw new UnsupportedOperationException("Non implémenté");
    }

    @Override
    public void supprimerProforma(Long proformaId, Long acteurAchatId) {
        throw new UnsupportedOperationException("Non implémenté");
    }

    @Override
    public List<ProformaOffreResponse> listerProformasParDa(Long daId) {
        throw new UnsupportedOperationException("Non implémenté");
    }

    @Override
    public boolean verifierQuorumFournisseurs(Long daId) {
        throw new UnsupportedOperationException("Non implémenté");
    }
}
