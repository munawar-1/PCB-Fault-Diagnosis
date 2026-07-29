package com.example.pcbfault.dto;

public class BoardErrorDto {
    private String testPoint;
    private String errorCode;
    private String symptom;
    private String aiRecommendedFix;
    private double aiMatchScore;

    public BoardErrorDto() {}

    public String getTestPoint() { return testPoint; }
    public void setTestPoint(String testPoint) { this.testPoint = testPoint; }
    public String getErrorCode() { return errorCode; }
    public void setErrorCode(String errorCode) { this.errorCode = errorCode; }
    public String getSymptom() { return symptom; }
    public void setSymptom(String symptom) { this.symptom = symptom; }
    public String getAiRecommendedFix() { return aiRecommendedFix; }
    public void setAiRecommendedFix(String aiRecommendedFix) { this.aiRecommendedFix = aiRecommendedFix; }
    public double getAiMatchScore() { return aiMatchScore; }
    public void setAiMatchScore(double aiMatchScore) { this.aiMatchScore = aiMatchScore; }
}
