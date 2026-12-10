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
@Table(name = "proformas")
public class Proforma extends AbstractUuidEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "demande_achat_id", nullable = false)
    private DemandeAchat demandeAchat;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "fournisseur_id", nullable = false)
    private Fournisseur fournisseur;

    @Column(name = "reference_proforma", length = 80)
    private String referenceProforma;

    @Column(name = "prix_total", nullable = false, precision = 14, scale = 2)
    private BigDecimal prixTotal;

    @Column(name = "delai_livraison_jours", nullable = false)
    private int delaiLivraisonJours;

    @Column(name = "delai_paiement_jours", nullable = false)
    private int delaiPaiementJours;

    @Column(columnDefinition = "text")
    private String commentaire;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "saisi_par", nullable = false)
    private Utilisateur saisiPar;

    @Column(name = "created_at", nullable = false)
    private OffsetDateTime createdAt;

    public DemandeAchat getDemandeAchat() {
        return demandeAchat;
    }

    public void setDemandeAchat(DemandeAchat demandeAchat) {
        this.demandeAchat = demandeAchat;
    }

    public Fournisseur getFournisseur() {
        return fournisseur;
    }

    public void setFournisseur(Fournisseur fournisseur) {
        this.fournisseur = fournisseur;
    }

    public String getReferenceProforma() {
        return referenceProforma;
    }

    public void setReferenceProforma(String referenceProforma) {
        this.referenceProforma = referenceProforma;
    }

    public BigDecimal getPrixTotal() {
        return prixTotal;
    }

    public void setPrixTotal(BigDecimal prixTotal) {
        this.prixTotal = prixTotal;
    }

    public int getDelaiLivraisonJours() {
        return delaiLivraisonJours;
    }

    public void setDelaiLivraisonJours(int delaiLivraisonJours) {
        this.delaiLivraisonJours = delaiLivraisonJours;
    }

    public int getDelaiPaiementJours() {
        return delaiPaiementJours;
    }

    public void setDelaiPaiementJours(int delaiPaiementJours) {
        this.delaiPaiementJours = delaiPaiementJours;
    }

    public String getCommentaire() {
        return commentaire;
    }

    public void setCommentaire(String commentaire) {
        this.commentaire = commentaire;
    }

    public Utilisateur getSaisiPar() {
        return saisiPar;
    }

    public void setSaisiPar(Utilisateur saisiPar) {
        this.saisiPar = saisiPar;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(OffsetDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
