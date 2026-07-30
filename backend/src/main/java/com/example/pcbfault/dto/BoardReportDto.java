package com.example.pcbfault.dto;

import java.util.List;

public class BoardReportDto {
    private String boardId;
    private String status; // "NO_FAULT", "FAULTY", "FIXED"
    private List<BoardErrorDto> errors;

    public BoardReportDto() {}

    public BoardReportDto(String boardId, List<BoardErrorDto> errors) {
        this.boardId = boardId;
        this.errors = errors;
    }
    
    public String getBoardId() { return boardId; }
    public void setBoardId(String boardId) { this.boardId = boardId; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public List<BoardErrorDto> getErrors() { return errors; }
    public void setErrors(List<BoardErrorDto> errors) { this.errors = errors; }
}
