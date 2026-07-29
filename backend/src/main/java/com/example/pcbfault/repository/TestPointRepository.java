package com.example.pcbfault.repository;

import com.example.pcbfault.entity.TestPoint;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface TestPointRepository extends JpaRepository<TestPoint, UUID> {
    List<TestPoint> findByPcbDesignId(UUID pcbDesignId);
    java.util.Optional<TestPoint> findByNameAndPcbDesignId(String name, UUID pcbDesignId);
}
