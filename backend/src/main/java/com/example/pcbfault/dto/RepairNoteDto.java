package com.example.pcbfault.dto;

import java.util.UUID;

public class RepairNoteDto {
    private UUID testPointId;
    private String errorCode;
    private String repairText;

    public RepairNoteDto() {}

    public UUID getTestPointId() { return testPointId; }
    public void setTestPointId(UUID testPointId) { this.testPointId = testPointId; }
    public String getErrorCode() { return errorCode; }
    public void setErrorCode(String errorCode) { this.errorCode = errorCode; }
    public String getRepairText() { return repairText; }
    public void setRepairText(String repairText) { this.repairText = repairText; }
}
