package com.amary.erp.achat.model;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "lignes_bon_reception")
public class LigneBonReception extends AbstractUuidEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "bon_reception_id", nullable = false)
    private BonReception bonReception;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ligne_bc_id", nullable = false)
    private LigneBonCommande ligneBonCommande;

    @Column(name = "quantite_recue_bl", nullable = false, precision = 14, scale = 3)
    private BigDecimal quantiteRecueBl;

    @Column(name = "quantite_defectueuse", nullable = false, precision = 14, scale = 3)
    private BigDecimal quantiteDefectueuse;

    @Column(name = "quantite_excedent", nullable = false, precision = 14, scale = 3)
    private BigDecimal quantiteExcedent;

    public BonReception getBonReception() {
        return bonReception;
    }

    public void setBonReception(BonReception bonReception) {
        this.bonReception = bonReception;
    }

    public LigneBonCommande getLigneBonCommande() {
        return ligneBonCommande;
    }

    public void setLigneBonCommande(LigneBonCommande ligneBonCommande) {
        this.ligneBonCommande = ligneBonCommande;
    }

    public BigDecimal getQuantiteRecueBl() {
        return quantiteRecueBl;
    }

    public void setQuantiteRecueBl(BigDecimal quantiteRecueBl) {
        this.quantiteRecueBl = quantiteRecueBl;
    }

    public BigDecimal getQuantiteDefectueuse() {
        return quantiteDefectueuse;
    }

    public void setQuantiteDefectueuse(BigDecimal quantiteDefectueuse) {
        this.quantiteDefectueuse = quantiteDefectueuse;
    }

    public BigDecimal getQuantiteExcedent() {
        return quantiteExcedent;
    }

    public void setQuantiteExcedent(BigDecimal quantiteExcedent) {
        this.quantiteExcedent = quantiteExcedent;
    }
}
