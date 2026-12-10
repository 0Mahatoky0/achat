package com.amary.erp.achat.model;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

@Entity
@Table(name = "articles")
public class Article extends AbstractUuidEntity {

    @Column(nullable = false, unique = true, length = 50)
    private String reference;

    @Column(nullable = false, length = 200)
    private String designation;

    @Column(nullable = false, length = 30)
    private String unite;

    @Column(name = "est_matiere_premiere", nullable = false)
    private boolean estMatierePremiere;

    @Column(name = "stock_actuel", nullable = false, precision = 14, scale = 3)
    private BigDecimal stockActuel;

    @Column(name = "created_at", nullable = false)
    private OffsetDateTime createdAt;

    public String getReference() {
        return reference;
    }

    public void setReference(String reference) {
        this.reference = reference;
    }

    public String getDesignation() {
        return designation;
    }

    public void setDesignation(String designation) {
        this.designation = designation;
    }

    public String getUnite() {
        return unite;
    }

    public void setUnite(String unite) {
        this.unite = unite;
    }

    public boolean isEstMatierePremiere() {
        return estMatierePremiere;
    }

    public void setEstMatierePremiere(boolean estMatierePremiere) {
        this.estMatierePremiere = estMatierePremiere;
    }

    public BigDecimal getStockActuel() {
        return stockActuel;
    }

    public void setStockActuel(BigDecimal stockActuel) {
        this.stockActuel = stockActuel;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(OffsetDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
