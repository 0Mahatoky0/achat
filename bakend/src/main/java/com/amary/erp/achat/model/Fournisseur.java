package com.amary.erp.achat.model;

import java.time.OffsetDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;

@Entity
@Table(name = "fournisseurs")
public class Fournisseur extends AbstractUuidEntity {

    @Column(nullable = false, length = 160)
    private String nom;

    @Column(length = 160)
    private String email;

    @Column(length = 50)
    private String telephone;

    @Column(nullable = false)
    private boolean actif;

    @Column(name = "created_at", nullable = false)
    private OffsetDateTime createdAt;

    public String getNom() {
        return nom;
    }

    public void setNom(String nom) {
        this.nom = nom;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getTelephone() {
        return telephone;
    }

    public void setTelephone(String telephone) {
        this.telephone = telephone;
    }

    public boolean isActif() {
        return actif;
    }

    public void setActif(boolean actif) {
        this.actif = actif;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(OffsetDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
