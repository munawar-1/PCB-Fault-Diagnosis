package com.example.pcbfault.service;

import com.example.pcbfault.entity.HistoricalRepairNote;
import com.example.pcbfault.entity.PcbDesign;
import com.example.pcbfault.entity.TestPoint;
import com.example.pcbfault.entity.User;
import com.example.pcbfault.repository.HistoricalRepairNoteRepository;
import com.example.pcbfault.repository.PcbDesignRepository;
import com.example.pcbfault.repository.TestPointRepository;
import com.example.pcbfault.repository.UserRepository;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVRecord;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.io.InputStreamReader;
import java.io.Reader;
import java.util.List;
import java.util.UUID;

@Service
public class HistoricalDataIngestionService {

    private final HistoricalRepairNoteRepository repairNoteRepository;
    private final PcbDesignRepository pcbDesignRepository;
    private final TestPointRepository testPointRepository;
    private final UserRepository userRepository;
    private final AiEmbeddingService embeddingService;

    public HistoricalDataIngestionService(HistoricalRepairNoteRepository repairNoteRepository,
                                          AiEmbeddingService embeddingService,
                                          PcbDesignRepository pcbDesignRepository,
                                          TestPointRepository testPointRepository,
                                          UserRepository userRepository) {
        this.repairNoteRepository = repairNoteRepository;
        this.embeddingService = embeddingService;
        this.pcbDesignRepository = pcbDesignRepository;
        this.testPointRepository = testPointRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public int processHistoricalCsv(UUID pcbDesignId, MultipartFile file) throws IOException {
        PcbDesign pcbDesign = pcbDesignRepository.findById(pcbDesignId)
                .orElseThrow(() -> new RuntimeException("PCB Design not found"));

        CSVFormat inputFormat = CSVFormat.DEFAULT.builder()
                .setHeader()
                .setSkipHeaderRecord(true)
                .setIgnoreHeaderCase(true)
                .setTrim(true)
                .build();

        int processedCount = 0;

        try (
            Reader reader = new InputStreamReader(file.getInputStream());
            CSVParser csvParser = new CSVParser(reader, inputFormat)
        ) {
            List<String> headers = csvParser.getHeaderNames();

            for (CSVRecord record : csvParser) {
                // Must be effectively final for lambda? No, the variables below are effectively final if not reassigned, but testPointName is modified.
                // We extract them first:
                String boardId = extractValue(record, headers, "Board_ID", "BoardID", "Serial_Number", "SN");
                String errorCode = extractValue(record, headers, "Error_Code", "ErrorCode", "Error Code");
                String symptom = extractValue(record, headers, "Symptom", "Description");
                String tempTpName = extractValue(record, headers, "Test_Point", "TestPoint", "TP");
                String repairAction = extractValue(record, headers, "Repair_Action", "RepairAction", "Fix");

                if (errorCode.isEmpty() && repairAction.isEmpty()) continue; // Skip empty rows
                final String testPointName = tempTpName.isEmpty() ? "UNKNOWN_TP" : tempTpName;

                // 1. Get or create TestPoint
                TestPoint testPoint = testPointRepository.findByNameAndPcbDesignId(testPointName, pcbDesignId)
                        .orElseGet(() -> {
                            TestPoint tp = new TestPoint();
                            tp.setName(testPointName);
                            tp.setPcbDesign(pcbDesign);
                            return testPointRepository.save(tp);
                        });

                // 2. Generate Embedding String
                String textToEmbed = "Error: " + errorCode + " at " + testPointName + ". Symptom: " + symptom + ". Fix: " + repairAction;
                
                // 3. Generate Vector
                float[] vector = embeddingService.generateEmbedding(textToEmbed);
                String embeddingJson = embeddingService.vectorToJson(vector);

                // 4. Save Historical Repair Note
                HistoricalRepairNote note = new HistoricalRepairNote();
                note.setTestPoint(testPoint);
                note.setBoardId(boardId);
                note.setErrorCode(errorCode);
                note.setSymptom(symptom);
                note.setRepairText(repairAction);
                note.setEmbeddingJson(embeddingJson);

                repairNoteRepository.save(note);
                processedCount++;
            }
        }
        
        return processedCount;
    }

    @Transactional
    public void processFeedback(com.example.pcbfault.dto.RepairFeedbackDto dto) {
        // Mark status as FIXED in report.json if jobId & boardId are present
        if (dto.getJobId() != null && dto.getBoardId() != null) {
            markBoardAsFixed(dto.getJobId(), dto.getBoardId());
        }

        // Update technician stats
        if (dto.getUsername() != null && !dto.getUsername().isEmpty()) {
            userRepository.findByUsername(dto.getUsername()).ifPresent(user -> {
                user.setBoardsFixed(user.getBoardsFixed() + 1);
                if (dto.getActualRepairAction() != null && !dto.getActualRepairAction().trim().isEmpty() && !dto.isWasHelpful()) {
                    user.setAiContributions(user.getAiContributions() + 1);
                }
                userRepository.save(user);
                System.out.println("[Technician Stats] Updated stats for user: " + dto.getUsername());
            });
        }

        if (dto.isWasHelpful()) {
            System.out.println("[AI Learning] Confirmed successful repair for Board " + dto.getBoardId() + " (Error: " + dto.getErrorCode() + ")");
            return;
        }

        if (dto.getActualRepairAction() == null || dto.getActualRepairAction().trim().isEmpty()) {
            return;
        }

        // 1. Locate Target PCB Blueprint
        PcbDesign pcbDesign = null;
        if (dto.getPcbDesignId() != null) {
            pcbDesign = pcbDesignRepository.findById(dto.getPcbDesignId()).orElse(null);
        }
        if (pcbDesign == null) {
            List<PcbDesign> designs = pcbDesignRepository.findAll();
            if (!designs.isEmpty()) {
                pcbDesign = designs.get(0);
            }
        }
        if (pcbDesign == null) {
            throw new RuntimeException("No PCB Design found to associate feedback with.");
        }

        final PcbDesign targetDesign = pcbDesign;
        final String tpName = (dto.getTestPoint() != null && !dto.getTestPoint().trim().isEmpty()) ? dto.getTestPoint() : "UNKNOWN_TP";

        // 2. Get or create TestPoint
        TestPoint testPoint = testPointRepository.findByNameAndPcbDesignId(tpName, targetDesign.getId())
                .orElseGet(() -> {
                    TestPoint tp = new TestPoint();
                    tp.setName(tpName);
                    tp.setPcbDesign(targetDesign);
                    return testPointRepository.save(tp);
                });

        // 3. Combine original error context + newly submitted human fix
        String textToEmbed = "Error: " + dto.getErrorCode() + " at " + tpName + 
                             ". Symptom: " + (dto.getSymptom() != null ? dto.getSymptom() : "") + 
                             ". Fix: " + dto.getActualRepairAction();

        // 4. Generate new vector embedding via AiEmbeddingService
        float[] vector = embeddingService.generateEmbedding(textToEmbed);
        String embeddingJson = embeddingService.vectorToJson(vector);

        // 5. Ingest into Vector Database / Repository for future searches
        HistoricalRepairNote note = new HistoricalRepairNote();
        note.setTestPoint(testPoint);
        note.setBoardId(dto.getBoardId());
        note.setErrorCode(dto.getErrorCode());
        note.setSymptom(dto.getSymptom());
        note.setRepairText(dto.getActualRepairAction());
        note.setEmbeddingJson(embeddingJson);

        repairNoteRepository.save(note);
        System.out.println("[AI Continuous Learning] Ingested new human fix vector for Error " + dto.getErrorCode() + " on Board " + dto.getBoardId());
    }

    private void markBoardAsFixed(String jobId, String boardId) {
        try {
            java.io.File reportFile = new java.io.File("./output_reports/JOB_" + jobId + "/Board_" + boardId + "/report.json");
            if (reportFile.exists()) {
                com.fasterxml.jackson.databind.ObjectMapper mapper = new com.fasterxml.jackson.databind.ObjectMapper();
                com.example.pcbfault.dto.BoardReportDto report = mapper.readValue(reportFile, com.example.pcbfault.dto.BoardReportDto.class);
                report.setStatus("FIXED");
                mapper.writerWithDefaultPrettyPrinter().writeValue(reportFile, report);
                System.out.println("[Board Status] Marked Board " + boardId + " in Job " + jobId + " as FIXED.");
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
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
