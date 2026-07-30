package com.example.pcbfault.service;

import com.example.pcbfault.dto.BoardErrorDto;
import com.example.pcbfault.dto.RecommendationResponseDto;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVPrinter;
import org.apache.commons.csv.CSVRecord;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.*;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class CsvBatchProcessingService {

    private final RepairRecommendationService recommendationService;

    public CsvBatchProcessingService(RepairRecommendationService recommendationService) {
        this.recommendationService = recommendationService;
    }

    public List<String> processBatchCsv(UUID pcbDesignId, MultipartFile file) throws IOException {
        String baseDir = "./output_reports/PCB_" + pcbDesignId.toString() + "/";
        Files.createDirectories(Paths.get(baseDir));

        CSVFormat inputFormat = CSVFormat.DEFAULT.builder()
                .setHeader()
                .setSkipHeaderRecord(true)
                .setIgnoreHeaderCase(true)
                .setTrim(true)
                .build();

        // Map to group errors by Board_ID
        Map<String, List<BoardErrorDto>> groupedErrors = new HashMap<>();

        try (
            Reader reader = new InputStreamReader(file.getInputStream());
            CSVParser csvParser = new CSVParser(reader, inputFormat)
        ) {
            List<String> headers = csvParser.getHeaderNames();

            for (CSVRecord record : csvParser) {
                String boardId = extractValue(record, headers, "Board_ID", "BoardID", "Serial_Number", "SN");
                if (boardId.trim().isEmpty()) boardId = "UNKNOWN_BOARD";

                String errorCode = extractValue(record, headers, "Error_Code", "ErrorCode", "Error Code").trim();
                String symptom = extractValue(record, headers, "Symptom", "Description").trim();
                String testPoint = extractValue(record, headers, "Test_Point", "TestPoint", "TP").trim();
                
                com.example.pcbfault.dto.BoardErrorDto errorDto = new com.example.pcbfault.dto.BoardErrorDto();
                errorDto.setErrorCode(errorCode);
                errorDto.setSymptom(symptom);
                errorDto.setTestPoint(testPoint);

                boolean isHealthy = false;
                if (errorCode.equalsIgnoreCase("NONE") || errorCode.equalsIgnoreCase("N/A") || errorCode.equalsIgnoreCase("OK")) {
                    isHealthy = true;
                } else if (symptom.toLowerCase().contains("normal operation") || symptom.toLowerCase().contains("success")) {
                    isHealthy = true;
                }

                if (isHealthy) {
                    errorDto.setAiRecommendedFix("No repair needed - Board is healthy.");
                    errorDto.setAiMatchScore(1.0); // 100% certainty
                } else {
                    String query = (errorCode + " " + symptom).trim();
                    if (query.isEmpty()) query = "Unknown Error";

                    List<RecommendationResponseDto> recs = recommendationService.getRecommendations(pcbDesignId, query);
                    
                    if (recs != null && !recs.isEmpty()) {
                        RecommendationResponseDto bestMatch = recs.get(0);
                        
                        // If similarity score is very low, we might not want to suggest a random fix
                        if (bestMatch.getSimilarityScore() < 0.20) { // lowered threshold just in case
                            errorDto.setAiRecommendedFix("No confident historical fix found. Please investigate manually.");
                            errorDto.setAiMatchScore(bestMatch.getSimilarityScore());
                        } else {
                            errorDto.setAiRecommendedFix(bestMatch.getRecommendedRepair());
                            errorDto.setAiMatchScore(bestMatch.getSimilarityScore());
                        }
                    } else {
                        // This happens when there is NO history available in the DB for this PCB Blueprint
                        errorDto.setAiRecommendedFix("No similar historical fix found (Empty Knowledge Base for this PCB Blueprint).");
                        errorDto.setAiMatchScore(0.0);
                    }
                }

                groupedErrors.computeIfAbsent(boardId, k -> new ArrayList<>()).add(errorDto);
            }
        }

        // Save JSON reports for each board
        com.fasterxml.jackson.databind.ObjectMapper objectMapper = new com.fasterxml.jackson.databind.ObjectMapper();
        List<String> processedBoards = new ArrayList<>();
        
        for (Map.Entry<String, List<com.example.pcbfault.dto.BoardErrorDto>> entry : groupedErrors.entrySet()) {
            String boardId = entry.getKey();
            String boardDir = baseDir + "Board_" + boardId + "/";
            Files.createDirectories(Paths.get(boardDir));

            com.example.pcbfault.dto.BoardReportDto report = new com.example.pcbfault.dto.BoardReportDto(boardId, entry.getValue());
            File reportFile = new File(boardDir + "report.json");
            objectMapper.writerWithDefaultPrettyPrinter().writeValue(reportFile, report);
            processedBoards.add(boardId);
        }
        
        return processedBoards;
    }

    private String extractValue(CSVRecord record, List<String> headers, String... possibleNames) {
        for (String name : possibleNames) {
            for (String header : headers) {
                if (header.equalsIgnoreCase(name)) {
                    return record.get(header);
                }
            }
        }
        return "";
    }
}
