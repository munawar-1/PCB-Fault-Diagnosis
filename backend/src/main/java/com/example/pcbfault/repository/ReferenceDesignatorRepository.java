package com.example.pcbfault.repository;

import com.example.pcbfault.entity.ReferenceDesignator;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ReferenceDesignatorRepository extends JpaRepository<ReferenceDesignator, UUID> {
    List<ReferenceDesignator> findByPcbDesignId(UUID pcbDesignId);
    Optional<ReferenceDesignator> findFirstByRefDesAndPcbDesignId(String refDes, UUID pcbDesignId);
}
