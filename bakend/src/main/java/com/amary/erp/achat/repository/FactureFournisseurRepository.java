package com.amary.erp.achat.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.amary.erp.achat.model.FactureFournisseur;

public interface FactureFournisseurRepository extends JpaRepository<FactureFournisseur, UUID> {
}
