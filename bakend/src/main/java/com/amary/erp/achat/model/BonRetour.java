package com.amary.erp.achat.model;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "bons_retour")
public class BonRetour extends AbstractUuidEntity {

    @Column(nullable = false, unique = true, length = 30)
    private String numero;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "bon_reception_id", nullable = false)
    private BonReception bonReception;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ligne_bc_id", nullable = false)
    private LigneBonCommande ligneBonCommande;

    @Column(nullable = false, length = 30)
    private String motif;

    @Column(name = "quantite_retournee", nullable = false, precision = 14, scale = 3)
    private BigDecimal quantiteRetournee;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "etabli_par", nullable = false)
    private Utilisateur etabliPar;

    @Column(name = "created_at", nullable = false)
    private OffsetDateTime createdAt;

    public String getNumero() {
        return numero;
    }

    public void setNumero(String numero) {
        this.numero = numero;
    }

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

    public String getMotif() {
        return motif;
    }

    public void setMotif(String motif) {
        this.motif = motif;
    }

    public BigDecimal getQuantiteRetournee() {
        return quantiteRetournee;
    }

    public void setQuantiteRetournee(BigDecimal quantiteRetournee) {
        this.quantiteRetournee = quantiteRetournee;
    }

    public Utilisateur getEtabliPar() {
        return etabliPar;
    }

    public void setEtabliPar(Utilisateur etabliPar) {
        this.etabliPar = etabliPar;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(OffsetDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
