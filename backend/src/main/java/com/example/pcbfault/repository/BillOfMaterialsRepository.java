package com.example.pcbfault.repository;

import com.example.pcbfault.entity.BillOfMaterials;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface BillOfMaterialsRepository extends JpaRepository<BillOfMaterials, UUID> {
    List<BillOfMaterials> findByPcbDesignId(UUID pcbDesignId);
    Optional<BillOfMaterials> findFirstByComponentNameAndPartNumberAndPcbDesignId(String componentName, String partNumber, UUID pcbDesignId);
}
