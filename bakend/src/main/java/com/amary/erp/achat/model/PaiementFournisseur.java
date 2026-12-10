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
@Table(name = "paiements_fournisseurs")
public class PaiementFournisseur extends AbstractUuidEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "facture_id", nullable = false, unique = true)
    private FactureFournisseur facture;

    @Column(name = "montant_paye", nullable = false, precision = 14, scale = 2)
    private BigDecimal montantPaye;

    @Column(name = "mode_paiement", nullable = false, length = 40)
    private String modePaiement;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "paye_par", nullable = false)
    private Utilisateur payePar;

    @Column(name = "paye_at", nullable = false)
    private OffsetDateTime payeAt;

    public FactureFournisseur getFacture() {
        return facture;
    }

    public void setFacture(FactureFournisseur facture) {
        this.facture = facture;
    }

    public BigDecimal getMontantPaye() {
        return montantPaye;
    }

    public void setMontantPaye(BigDecimal montantPaye) {
        this.montantPaye = montantPaye;
    }

    public String getModePaiement() {
        return modePaiement;
    }

    public void setModePaiement(String modePaiement) {
        this.modePaiement = modePaiement;
    }

    public Utilisateur getPayePar() {
        return payePar;
    }

    public void setPayePar(Utilisateur payePar) {
        this.payePar = payePar;
    }

    public OffsetDateTime getPayeAt() {
        return payeAt;
    }

    public void setPayeAt(OffsetDateTime payeAt) {
        this.payeAt = payeAt;
    }
}
