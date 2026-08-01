package com.example.pcbfault.dto;

public class TechnicianStatsDto {
    private String username;
    private int boardsFixed;
    private int aiContributions;

    public TechnicianStatsDto() {}

    public TechnicianStatsDto(String username, int boardsFixed, int aiContributions) {
        this.username = username;
        this.boardsFixed = boardsFixed;
        this.aiContributions = aiContributions;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public int getBoardsFixed() {
        return boardsFixed;
    }

    public void setBoardsFixed(int boardsFixed) {
        this.boardsFixed = boardsFixed;
    }

    public int getAiContributions() {
        return aiContributions;
    }

    public void setAiContributions(int aiContributions) {
        this.aiContributions = aiContributions;
    }
}
