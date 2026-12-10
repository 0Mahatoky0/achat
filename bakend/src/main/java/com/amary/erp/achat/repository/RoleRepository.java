package com.amary.erp.achat.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.amary.erp.achat.model.Role;

public interface RoleRepository extends JpaRepository<Role, String> {
}
