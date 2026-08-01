package com.example.pcbfault.controller;

import com.example.pcbfault.dto.RepairNoteDto;
import com.example.pcbfault.dto.RecommendationResponseDto;
import com.example.pcbfault.dto.HistoricalRepairNoteDto;
import com.example.pcbfault.entity.HistoricalRepairNote;
import com.example.pcbfault.repository.HistoricalRepairNoteRepository;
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
    private final HistoricalRepairNoteRepository historicalRepairNoteRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public AiRecommendationController(RepairRecommendationService recommendationService,
                                      CsvBatchProcessingService csvBatchProcessingService,
                                      HistoricalDataIngestionService ingestionService,
                                      BoardGroupingService boardGroupingService,
                                      HistoricalRepairNoteRepository historicalRepairNoteRepository) {
        this.recommendationService = recommendationService;
        this.csvBatchProcessingService = csvBatchProcessingService;
        this.ingestionService = ingestionService;
        this.boardGroupingService = boardGroupingService;
        this.historicalRepairNoteRepository = historicalRepairNoteRepository;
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

    @GetMapping("/historical-notes")
    public ResponseEntity<List<HistoricalRepairNoteDto>> getHistoricalNotes(@RequestParam("pcbDesignId") UUID pcbDesignId) {
        List<HistoricalRepairNote> notes = historicalRepairNoteRepository.findByTestPointPcbDesignId(pcbDesignId);
        List<HistoricalRepairNoteDto> dtos = notes.stream().map(note -> {
            HistoricalRepairNoteDto dto = new HistoricalRepairNoteDto();
            dto.setId(note.getId());
            dto.setTestPointDesignator(note.getTestPoint() != null ? note.getTestPoint().getName() : null);
            dto.setErrorCode(note.getErrorCode());
            dto.setRepairText(note.getRepairText());
            dto.setBoardId(note.getBoardId());
            dto.setSymptom(note.getSymptom());
            dto.setCreatedAt(note.getCreatedAt());
            return dto;
        }).toList();
        return ResponseEntity.ok(dtos);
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
            String jobId = UUID.randomUUID().toString();
            csvBatchProcessingService.processBatchCsv(pcbDesignId, jobId, file);
            return ResponseEntity.ok(Map.of("jobId", jobId));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body("Failed to process batch CSV: " + e.getMessage());
        }
    }

    @GetMapping("/batch/jobs")
    public ResponseEntity<?> getAllBatchJobs(@RequestParam(required = false) String pcbDesignId) {
        java.io.File dir = new java.io.File("./output_reports/");
        if (!dir.exists() || !dir.isDirectory()) {
            return ResponseEntity.ok(java.util.Collections.emptyList());
        }

        java.io.File[] jobDirs = dir.listFiles((current, name) -> name.startsWith("JOB_") && new java.io.File(current, name).isDirectory());
        if (jobDirs == null) return ResponseEntity.ok(java.util.Collections.emptyList());

        List<Map<String, Object>> jobList = new java.util.ArrayList<>();
        com.fasterxml.jackson.databind.ObjectMapper mapper = new com.fasterxml.jackson.databind.ObjectMapper();

        for (java.io.File jobFolder : jobDirs) {
            String jobId = jobFolder.getName().replace("JOB_", "");
            long lastModified = jobFolder.lastModified();
            
            // Filter by pcbDesignId if provided
            if (pcbDesignId != null && !pcbDesignId.isEmpty()) {
                java.io.File metaFile = new java.io.File(jobFolder, "metadata.json");
                if (metaFile.exists()) {
                    try {
                        Map<String, String> meta = mapper.readValue(metaFile, Map.class);
                        if (!pcbDesignId.equals(meta.get("pcbDesignId"))) {
                            continue;
                        }
                    } catch (Exception e) {}
                } else {
                    // Skip old jobs without metadata when filtering
                    continue;
                }
            }

            java.io.File[] boardDirs = jobFolder.listFiles((current, name) -> name.startsWith("Board_") && new java.io.File(current, name).isDirectory());
            int totalBoards = 0;
            int faultyBoards = 0;

            if (boardDirs != null) {
                totalBoards = boardDirs.length;
                for (java.io.File boardFolder : boardDirs) {
                    java.io.File reportFile = new java.io.File(boardFolder, "report.json");
                    if (reportFile.exists()) {
                        try {
                            com.example.pcbfault.dto.BoardReportDto report = mapper.readValue(reportFile, com.example.pcbfault.dto.BoardReportDto.class);
                            for (com.example.pcbfault.dto.BoardErrorDto error : report.getErrors()) {
                                if (!"NONE".equalsIgnoreCase(error.getErrorCode()) && !"N/A".equalsIgnoreCase(error.getErrorCode()) && !"OK".equalsIgnoreCase(error.getErrorCode())) {
                                    faultyBoards++;
                                    break;
                                }
                            }
                        } catch (Exception ignored) {}
                    }
                }
            }

            Map<String, Object> jobSummary = new java.util.HashMap<>();
            jobSummary.put("jobId", jobId);
            jobSummary.put("timestamp", lastModified);
            jobSummary.put("totalBoards", totalBoards);
            jobSummary.put("faultyBoards", faultyBoards);
            jobSummary.put("healthyBoards", totalBoards - faultyBoards);
            jobList.add(jobSummary);
        }

        jobList.sort((a, b) -> Long.compare((Long) b.get("timestamp"), (Long) a.get("timestamp")));
        return ResponseEntity.ok(jobList);
    }

    @GetMapping("/batch/jobs/{jobId}")
    public ResponseEntity<?> getBatchMasterReport(@PathVariable String jobId) {
        java.io.File dir = new java.io.File("./output_reports/JOB_" + jobId + "/");
        if (!dir.exists() || !dir.isDirectory()) {
            return ResponseEntity.notFound().build();
        }
        
        String[] directories = dir.list((current, name) -> new java.io.File(current, name).isDirectory());
        if (directories == null) return ResponseEntity.ok(java.util.Collections.emptyList());
        
        List<Map<String, Object>> masterReport = new java.util.ArrayList<>();
        com.fasterxml.jackson.databind.ObjectMapper objectMapper = new com.fasterxml.jackson.databind.ObjectMapper();
        
        for (String d : directories) {
            String boardId = d.replace("Board_", "");
            java.io.File reportFile = new java.io.File(dir, d + "/report.json");
            if (reportFile.exists()) {
                try {
                    com.example.pcbfault.dto.BoardReportDto report = objectMapper.readValue(reportFile, com.example.pcbfault.dto.BoardReportDto.class);
                    
                    String status = "NO_FAULT";
                    if (report.getStatus() != null && "FIXED".equalsIgnoreCase(report.getStatus())) {
                        status = "FIXED";
                    } else {
                        boolean isFaulty = false;
                        for (com.example.pcbfault.dto.BoardErrorDto error : report.getErrors()) {
                            if (!"NONE".equalsIgnoreCase(error.getErrorCode()) && !"N/A".equalsIgnoreCase(error.getErrorCode()) && !"OK".equalsIgnoreCase(error.getErrorCode())) {
                                isFaulty = true;
                                break;
                            }
                        }
                        status = isFaulty ? "FAULTY" : "NO_FAULT";
                    }
                    
                    masterReport.add(Map.of(
                        "boardId", boardId,
                        "status", status,
                        "isFaulty", "FAULTY".equalsIgnoreCase(status)
                    ));
                } catch (java.io.IOException e) {
                    e.printStackTrace();
                }
            }
        }
        return ResponseEntity.ok(masterReport);
    }

    @GetMapping("/batch/jobs/{jobId}/pcb/{boardId}")
    public ResponseEntity<?> getBatchDetailReport(@PathVariable String jobId, @PathVariable String boardId) {
        java.io.File reportFile = new java.io.File("./output_reports/JOB_" + jobId + "/Board_" + boardId + "/report.json");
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

    @PostMapping("/feedback")
    public ResponseEntity<?> submitFeedback(@RequestBody com.example.pcbfault.dto.RepairFeedbackDto feedbackDto) {
        try {
            ingestionService.processFeedback(feedbackDto);
            return ResponseEntity.ok(Map.of("message", "Feedback recorded successfully. AI has ingested the fix."));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body("Failed to record feedback: " + e.getMessage());
        }
    }
}
