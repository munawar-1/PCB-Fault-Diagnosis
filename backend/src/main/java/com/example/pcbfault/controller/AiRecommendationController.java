package com.example.pcbfault.controller;

import com.example.pcbfault.dto.RepairNoteDto;
import com.example.pcbfault.dto.RecommendationResponseDto;
import com.example.pcbfault.service.CsvBatchProcessingService;
import com.example.pcbfault.service.HistoricalDataIngestionService;
import com.example.pcbfault.service.RepairRecommendationService;
import com.example.pcbfault.service.BoardGroupingService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/ai")
@CrossOrigin(origins = "*")
public class AiRecommendationController {

    private final RepairRecommendationService recommendationService;
    private final CsvBatchProcessingService csvBatchProcessingService;
    private final HistoricalDataIngestionService ingestionService;
    private final BoardGroupingService boardGroupingService;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public AiRecommendationController(RepairRecommendationService recommendationService,
                                      CsvBatchProcessingService csvBatchProcessingService,
                                      HistoricalDataIngestionService ingestionService,
                                      BoardGroupingService boardGroupingService) {
        this.recommendationService = recommendationService;
        this.csvBatchProcessingService = csvBatchProcessingService;
        this.ingestionService = ingestionService;
        this.boardGroupingService = boardGroupingService;
    }

    private final Map<String, List<RecommendationResponseDto>> jobCache = new java.util.concurrent.ConcurrentHashMap<>();

    @PostMapping("/repair-notes")
    public ResponseEntity<Void> addHistoricalNote(@RequestBody RepairNoteDto dto) {
        recommendationService.saveRepairNote(dto);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/historical-upload")
    public ResponseEntity<?> uploadHistoricalData(
            @RequestParam("pcbDesignId") UUID pcbDesignId,
            @RequestParam("file") org.springframework.web.multipart.MultipartFile file) {
        try {
            int count = ingestionService.processHistoricalCsv(pcbDesignId, file);
            return ResponseEntity.ok("Successfully ingested " + count + " historical repair records.");
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body("Failed to ingest historical data: " + e.getMessage());
        }
    }

    @GetMapping("/recommendations")
    public ResponseEntity<List<RecommendationResponseDto>> getRecommendations(
            @RequestParam UUID pcbDesignId,
            @RequestParam String errorCode) {
        return ResponseEntity.ok(recommendationService.getRecommendations(pcbDesignId, errorCode));
    }

    @PostMapping("/jobs/recommendations")
    public ResponseEntity<?> createRecommendationJob(
            @RequestParam UUID pcbDesignId,
            @RequestParam String errorCode) {
        try {
            List<RecommendationResponseDto> results = recommendationService.getRecommendations(pcbDesignId, errorCode);
            String jobId = UUID.randomUUID().toString();
            jobCache.put(jobId, results);
            return ResponseEntity.ok(Map.of("jobId", jobId));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/jobs/{jobId}")
    public ResponseEntity<?> getJobResults(@PathVariable String jobId) {
        if (!jobCache.containsKey(jobId)) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(jobCache.get(jobId));
    }

    @PostMapping("/batch-recommendations")
    public ResponseEntity<?> processBatch(
            @RequestParam("pcbDesignId") UUID pcbDesignId,
            @RequestParam("file") org.springframework.web.multipart.MultipartFile file) {
        try {
            List<String> processedBoards = csvBatchProcessingService.processBatchCsv(pcbDesignId, file);
            return ResponseEntity.ok(processedBoards);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body("Failed to process batch CSV: " + e.getMessage());
        }
    }

    @GetMapping("/reports")
    public ResponseEntity<Map<String, List<String>>> getReportsList(@RequestParam UUID pcbDesignId) {
        java.io.File dir = new java.io.File("./output_reports/PCB_" + pcbDesignId.toString() + "/");
        if (!dir.exists() || !dir.isDirectory()) {
            return ResponseEntity.ok(java.util.Collections.emptyMap());
        }
        String[] directories = dir.list((current, name) -> new java.io.File(current, name).isDirectory());
        if (directories == null) return ResponseEntity.ok(java.util.Collections.emptyMap());
        
        List<String> boardIds = java.util.Arrays.stream(directories)
                .map(d -> d.replace("Board_", ""))
                .collect(java.util.stream.Collectors.toList());
                
        Map<String, List<String>> groupedBoards = boardGroupingService.groupAndSortBoards(boardIds);
        return ResponseEntity.ok(groupedBoards);
    }

    @GetMapping("/reports/{boardId}")
    public ResponseEntity<?> getBoardReport(@RequestParam UUID pcbDesignId, @PathVariable String boardId) {
        java.io.File reportFile = new java.io.File("./output_reports/PCB_" + pcbDesignId.toString() + "/Board_" + boardId + "/report.json");
        if (!reportFile.exists()) {
            return ResponseEntity.notFound().build();
        }
        try {
            com.fasterxml.jackson.databind.ObjectMapper objectMapper = new com.fasterxml.jackson.databind.ObjectMapper();
            com.example.pcbfault.dto.BoardReportDto report = objectMapper.readValue(reportFile, com.example.pcbfault.dto.BoardReportDto.class);
            return ResponseEntity.ok(report);
        } catch (java.io.IOException e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body("Failed to read report: " + e.getMessage());
        }
    }
}
