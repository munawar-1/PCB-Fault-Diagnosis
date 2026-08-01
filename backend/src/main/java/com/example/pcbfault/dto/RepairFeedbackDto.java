package com.example.pcbfault.dto;

import java.util.UUID;

public class RepairFeedbackDto {
    private UUID pcbDesignId;
    private String jobId;
    private String boardId;
    private String testPoint;
    private String errorCode;
    private String symptom;
    private boolean wasHelpful;
    private String actualRepairAction;
    private String username;

    public RepairFeedbackDto() {}

    public String getJobId() { return jobId; }
    public void setJobId(String jobId) { this.jobId = jobId; }

    public UUID getPcbDesignId() { return pcbDesignId; }
    public void setPcbDesignId(UUID pcbDesignId) { this.pcbDesignId = pcbDesignId; }

    public String getBoardId() { return boardId; }
    public void setBoardId(String boardId) { this.boardId = boardId; }

    public String getTestPoint() { return testPoint; }
    public void setTestPoint(String testPoint) { this.testPoint = testPoint; }

    public String getErrorCode() { return errorCode; }
    public void setErrorCode(String errorCode) { this.errorCode = errorCode; }

    public String getSymptom() { return symptom; }
    public void setSymptom(String symptom) { this.symptom = symptom; }

    public boolean isWasHelpful() { return wasHelpful; }
    public void setWasHelpful(boolean wasHelpful) { this.wasHelpful = wasHelpful; }

    public String getActualRepairAction() { return actualRepairAction; }
    public void setActualRepairAction(String actualRepairAction) { this.actualRepairAction = actualRepairAction; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
}
