package com.example.pcbfault.dto;

import java.time.LocalDateTime;
import java.util.UUID;

public class HistoricalRepairNoteDto {
    private UUID id;
    private String testPointDesignator;
    private String errorCode;
    private String repairText;
    private String boardId;
    private String symptom;
    private LocalDateTime createdAt;

    public HistoricalRepairNoteDto() {}

    public HistoricalRepairNoteDto(UUID id, String testPointDesignator, String errorCode, String repairText, String boardId, String symptom, LocalDateTime createdAt) {
        this.id = id;
        this.testPointDesignator = testPointDesignator;
        this.errorCode = errorCode;
        this.repairText = repairText;
        this.boardId = boardId;
        this.symptom = symptom;
        this.createdAt = createdAt;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public String getTestPointDesignator() { return testPointDesignator; }
    public void setTestPointDesignator(String testPointDesignator) { this.testPointDesignator = testPointDesignator; }
    public String getErrorCode() { return errorCode; }
    public void setErrorCode(String errorCode) { this.errorCode = errorCode; }
    public String getRepairText() { return repairText; }
    public void setRepairText(String repairText) { this.repairText = repairText; }
    public String getBoardId() { return boardId; }
    public void setBoardId(String boardId) { this.boardId = boardId; }
    public String getSymptom() { return symptom; }
    public void setSymptom(String symptom) { this.symptom = symptom; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
