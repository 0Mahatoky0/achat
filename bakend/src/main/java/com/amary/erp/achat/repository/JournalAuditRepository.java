package com.amary.erp.achat.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.amary.erp.achat.model.JournalAudit;

public interface JournalAuditRepository extends JpaRepository<JournalAudit, Long> {
}
