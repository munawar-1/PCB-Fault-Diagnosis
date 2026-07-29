package com.example.pcbfault.entity;

import jakarta.persistence.*;
import java.util.UUID;
import org.hibernate.annotations.CreationTimestamp;
import java.time.LocalDateTime;

@Entity
@Table(name = "historical_repair_note")
public class HistoricalRepairNote {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "test_point_id", nullable = false)
    private TestPoint testPoint;

    @Column(name = "error_code", nullable = false)
    private String errorCode;

    @Column(name = "repair_text", columnDefinition = "TEXT", nullable = false)
    private String repairText;

    @Column(name = "embedding_json", columnDefinition = "TEXT")
    private String embeddingJson;

    @Column(name = "board_id")
    private String boardId;

    @Column(columnDefinition = "TEXT")
    private String symptom;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    public HistoricalRepairNote() {}

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public TestPoint getTestPoint() { return testPoint; }
    public void setTestPoint(TestPoint testPoint) { this.testPoint = testPoint; }
    public String getErrorCode() { return errorCode; }
    public void setErrorCode(String errorCode) { this.errorCode = errorCode; }
    public String getRepairText() { return repairText; }
    public void setRepairText(String repairText) { this.repairText = repairText; }
    public String getEmbeddingJson() { return embeddingJson; }
    public void setEmbeddingJson(String embeddingJson) { this.embeddingJson = embeddingJson; }
    public String getBoardId() { return boardId; }
    public void setBoardId(String boardId) { this.boardId = boardId; }
    public String getSymptom() { return symptom; }
    public void setSymptom(String symptom) { this.symptom = symptom; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
