package com.example.pcbfault.repository;

import com.example.pcbfault.entity.PcbDesign;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface PcbDesignRepository extends JpaRepository<PcbDesign, UUID> {
}
