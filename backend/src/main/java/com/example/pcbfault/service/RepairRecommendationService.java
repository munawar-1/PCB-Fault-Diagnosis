package com.example.pcbfault.service;

import com.example.pcbfault.dto.RepairNoteDto;
import com.example.pcbfault.dto.RecommendationResponseDto;
import com.example.pcbfault.entity.HistoricalRepairNote;
import com.example.pcbfault.entity.TestPoint;
import com.example.pcbfault.repository.HistoricalRepairNoteRepository;
import com.example.pcbfault.repository.TestPointRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class RepairRecommendationService {

    private final HistoricalRepairNoteRepository repairNoteRepository;
    private final TestPointRepository testPointRepository;
    private final AiEmbeddingService aiEmbeddingService;
    private final LlmGenerationService llmGenerationService;

    public RepairRecommendationService(HistoricalRepairNoteRepository repairNoteRepository, 
                                       TestPointRepository testPointRepository, 
                                       AiEmbeddingService aiEmbeddingService,
                                       LlmGenerationService llmGenerationService) {
        this.repairNoteRepository = repairNoteRepository;
        this.testPointRepository = testPointRepository;
        this.aiEmbeddingService = aiEmbeddingService;
        this.llmGenerationService = llmGenerationService;
    }

    public void saveRepairNote(RepairNoteDto dto) {
        TestPoint testPoint = testPointRepository.findById(dto.getTestPointId())
                .orElseThrow(() -> new RuntimeException("TestPoint not found"));

        String textToEmbed = "Error: " + dto.getErrorCode() + ". Repair action: " + dto.getRepairText();
        float[] vector = aiEmbeddingService.generateEmbedding(textToEmbed);

        HistoricalRepairNote note = new HistoricalRepairNote();
        note.setTestPoint(testPoint);
        note.setErrorCode(dto.getErrorCode());
        note.setRepairText(dto.getRepairText());
        note.setEmbeddingJson(aiEmbeddingService.vectorToJson(vector));

        repairNoteRepository.save(note);
    }

    public List<RecommendationResponseDto> getRecommendations(UUID pcbDesignId, String incomingErrorCode) {
        List<HistoricalRepairNote> history = repairNoteRepository.findByTestPointPcbDesignId(pcbDesignId);
        
        if (history.isEmpty()) {
            return List.of();
        }

        String queryText = "Error: " + incomingErrorCode;
        float[] queryVector = aiEmbeddingService.generateEmbedding(queryText);

        List<RecommendationResponseDto> scoredRecommendations = new ArrayList<>();

        for (HistoricalRepairNote note : history) {
            float[] noteVector = aiEmbeddingService.jsonToVector(note.getEmbeddingJson());
            double similarity = cosineSimilarity(queryVector, noteVector);
            
            if (similarity > 0.3) {
                RecommendationResponseDto dto = new RecommendationResponseDto();
                dto.setMatchedErrorCode(note.getErrorCode());
                String testPointName = note.getTestPoint() != null ? note.getTestPoint().getName() : "Unknown";
                
                String expandedGuide = llmGenerationService.generateDetailedRepairGuide(
                        note.getErrorCode(), 
                        note.getSymptom() != null ? note.getSymptom() : "N/A", 
                        testPointName, 
                        note.getRepairText()
                );
                
                dto.setRecommendedRepair(expandedGuide);
                dto.setTestPointName(testPointName);
                dto.setSimilarityScore(similarity);
                scoredRecommendations.add(dto);
            }
        }

        return scoredRecommendations.stream()
                .sorted(Comparator.comparing(RecommendationResponseDto::getSimilarityScore).reversed())
                .limit(3)
                .collect(Collectors.toList());
    }

    private double cosineSimilarity(float[] vectorA, float[] vectorB) {
        if (vectorA.length == 0 || vectorB.length == 0 || vectorA.length != vectorB.length) return 0.0;
        double dotProduct = 0.0;
        double normA = 0.0;
        double normB = 0.0;
        for (int i = 0; i < vectorA.length; i++) {
            dotProduct += vectorA[i] * vectorB[i];
            normA += vectorA[i] * vectorA[i];
            normB += vectorB[i] * vectorB[i];
        }
        if (normA == 0.0 || normB == 0.0) return 0.0;
        return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
    }
    
    public long getRecommendationCount() {
        return repairNoteRepository.count();
    }
}
