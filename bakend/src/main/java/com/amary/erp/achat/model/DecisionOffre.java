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
@Table(name = "decisions_offre")
public class DecisionOffre extends AbstractUuidEntity {

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "demande_achat_id", nullable = false, unique = true)
    private DemandeAchat demandeAchat;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "proforma_choisie_id", nullable = false)
    private Proforma proformaChoisie;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "decideur_id", nullable = false)
    private Utilisateur decideur;

    @Column(name = "role_decideur", nullable = false, length = 20)
    private String roleDecideur;

    @Column(name = "seuil_applique", nullable = false, precision = 14, scale = 2)
    private BigDecimal seuilApplique;

    @Column(name = "critere_aide_dg", length = 20)
    private String critereAideDg;

    @Column(name = "motif_choix", nullable = false, columnDefinition = "text")
    private String motifChoix;

    @Column(name = "validee_at", nullable = false)
    private OffsetDateTime valideeAt;

    public DemandeAchat getDemandeAchat() {
        return demandeAchat;
    }

    public void setDemandeAchat(DemandeAchat demandeAchat) {
        this.demandeAchat = demandeAchat;
    }

    public Proforma getProformaChoisie() {
        return proformaChoisie;
    }

    public void setProformaChoisie(Proforma proformaChoisie) {
        this.proformaChoisie = proformaChoisie;
    }

    public Utilisateur getDecideur() {
        return decideur;
    }

    public void setDecideur(Utilisateur decideur) {
        this.decideur = decideur;
    }

    public String getRoleDecideur() {
        return roleDecideur;
    }

    public void setRoleDecideur(String roleDecideur) {
        this.roleDecideur = roleDecideur;
    }

    public BigDecimal getSeuilApplique() {
        return seuilApplique;
    }

    public void setSeuilApplique(BigDecimal seuilApplique) {
        this.seuilApplique = seuilApplique;
    }

    public String getCritereAideDg() {
        return critereAideDg;
    }

    public void setCritereAideDg(String critereAideDg) {
        this.critereAideDg = critereAideDg;
    }

    public String getMotifChoix() {
        return motifChoix;
    }

    public void setMotifChoix(String motifChoix) {
        this.motifChoix = motifChoix;
    }

    public OffsetDateTime getValideeAt() {
        return valideeAt;
    }

    public void setValideeAt(OffsetDateTime valideeAt) {
        this.valideeAt = valideeAt;
    }
}
