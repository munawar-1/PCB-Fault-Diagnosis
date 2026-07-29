package com.example.pcbfault.repository;

import com.example.pcbfault.entity.HistoricalRepairNote;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface HistoricalRepairNoteRepository extends JpaRepository<HistoricalRepairNote, UUID> {
    List<HistoricalRepairNote> findByTestPointId(UUID testPointId);
    List<HistoricalRepairNote> findByTestPointPcbDesignId(UUID pcbDesignId);
}
