package com.amary.erp.achat.model;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "lignes_facture_fournisseur")
public class LigneFactureFournisseur extends AbstractUuidEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "facture_id", nullable = false)
    private FactureFournisseur facture;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ligne_bc_id", nullable = false)
    private LigneBonCommande ligneBonCommande;

    @Column(name = "quantite_facturee", nullable = false, precision = 14, scale = 3)
    private BigDecimal quantiteFacturee;

    @Column(name = "prix_unitaire_ht", nullable = false, precision = 14, scale = 2)
    private BigDecimal prixUnitaireHt;

    public FactureFournisseur getFacture() {
        return facture;
    }

    public void setFacture(FactureFournisseur facture) {
        this.facture = facture;
    }

    public LigneBonCommande getLigneBonCommande() {
        return ligneBonCommande;
    }

    public void setLigneBonCommande(LigneBonCommande ligneBonCommande) {
        this.ligneBonCommande = ligneBonCommande;
    }

    public BigDecimal getQuantiteFacturee() {
        return quantiteFacturee;
    }

    public void setQuantiteFacturee(BigDecimal quantiteFacturee) {
        this.quantiteFacturee = quantiteFacturee;
    }

    public BigDecimal getPrixUnitaireHt() {
        return prixUnitaireHt;
    }

    public void setPrixUnitaireHt(BigDecimal prixUnitaireHt) {
        this.prixUnitaireHt = prixUnitaireHt;
    }
}
