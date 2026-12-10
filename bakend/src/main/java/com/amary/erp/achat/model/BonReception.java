package com.amary.erp.achat.model;

import java.time.OffsetDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "bons_reception")
public class BonReception extends AbstractUuidEntity {

    @Column(nullable = false, unique = true, length = 30)
    private String numero;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "bon_commande_id", nullable = false)
    private BonCommande bonCommande;

    @Column(name = "reference_bl_fournisseur", length = 80)
    private String referenceBlFournisseur;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "receptionne_par", nullable = false)
    private Utilisateur receptionnePar;

    @Column(name = "entite_type", nullable = false, length = 30)
    private String entiteType;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "statut_id", nullable = false)
    private Statut statut;

    @Column(name = "validee_at")
    private OffsetDateTime valideeAt;

    @Column(name = "created_at", nullable = false)
    private OffsetDateTime createdAt;

    public String getNumero() {
        return numero;
    }

    public void setNumero(String numero) {
        this.numero = numero;
    }

    public BonCommande getBonCommande() {
        return bonCommande;
    }

    public void setBonCommande(BonCommande bonCommande) {
        this.bonCommande = bonCommande;
    }

    public String getReferenceBlFournisseur() {
        return referenceBlFournisseur;
    }

    public void setReferenceBlFournisseur(String referenceBlFournisseur) {
        this.referenceBlFournisseur = referenceBlFournisseur;
    }

    public Utilisateur getReceptionnePar() {
        return receptionnePar;
    }

    public void setReceptionnePar(Utilisateur receptionnePar) {
        this.receptionnePar = receptionnePar;
    }

    public String getEntiteType() {
        return entiteType;
    }

    public void setEntiteType(String entiteType) {
        this.entiteType = entiteType;
    }

    public Statut getStatut() {
        return statut;
    }

    public void setStatut(Statut statut) {
        this.statut = statut;
    }

    public OffsetDateTime getValideeAt() {
        return valideeAt;
    }

    public void setValideeAt(OffsetDateTime valideeAt) {
        this.valideeAt = valideeAt;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(OffsetDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
