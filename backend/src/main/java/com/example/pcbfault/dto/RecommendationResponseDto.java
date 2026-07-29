package com.example.pcbfault.dto;

public class RecommendationResponseDto {
    private String matchedErrorCode;
    private String recommendedRepair;
    private String testPointName;
    private double similarityScore;

    public RecommendationResponseDto() {}

    public RecommendationResponseDto(String matchedErrorCode, String recommendedRepair, String testPointName, double similarityScore) {
        this.matchedErrorCode = matchedErrorCode;
        this.recommendedRepair = recommendedRepair;
        this.testPointName = testPointName;
        this.similarityScore = similarityScore;
    }

    public String getMatchedErrorCode() { return matchedErrorCode; }
    public void setMatchedErrorCode(String matchedErrorCode) { this.matchedErrorCode = matchedErrorCode; }
    public String getRecommendedRepair() { return recommendedRepair; }
    public void setRecommendedRepair(String recommendedRepair) { this.recommendedRepair = recommendedRepair; }
    public String getTestPointName() { return testPointName; }
    public void setTestPointName(String testPointName) { this.testPointName = testPointName; }
    public double getSimilarityScore() { return similarityScore; }
    public void setSimilarityScore(double similarityScore) { this.similarityScore = similarityScore; }
}
