package com.example.pcbfault.controller;

import com.example.pcbfault.dto.RepairNoteDto;
import com.example.pcbfault.dto.RecommendationResponseDto;
import com.example.pcbfault.service.RepairRecommendationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/ai")
@CrossOrigin(origins = "*")
public class AiRecommendationController {

    private final RepairRecommendationService recommendationService;

    public AiRecommendationController(RepairRecommendationService recommendationService) {
        this.recommendationService = recommendationService;
    }

    @PostMapping("/repair-notes")
    public ResponseEntity<Void> addHistoricalNote(@RequestBody RepairNoteDto dto) {
        recommendationService.saveRepairNote(dto);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/recommendations")
    public ResponseEntity<List<RecommendationResponseDto>> getRecommendations(
            @RequestParam UUID pcbDesignId,
            @RequestParam String errorCode) {
        return ResponseEntity.ok(recommendationService.getRecommendations(pcbDesignId, errorCode));
    }
}
