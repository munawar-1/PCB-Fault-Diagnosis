package com.example.pcbfault.controller;

import com.example.pcbfault.dto.ReferenceDesignatorDto;
import com.example.pcbfault.service.ReferenceDesignatorService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/reference-designators")
@CrossOrigin(origins = "*")
public class ReferenceDesignatorController {

    private final ReferenceDesignatorService refDesService;

    public ReferenceDesignatorController(ReferenceDesignatorService refDesService) {
        this.refDesService = refDesService;
    }

    @GetMapping
    public ResponseEntity<List<ReferenceDesignatorDto>> getByPcbDesignId(@RequestParam UUID pcbDesignId) {
        return ResponseEntity.ok(refDesService.getByPcbDesignId(pcbDesignId));
    }

    @PutMapping("/{id}/coordinates")
    public ResponseEntity<ReferenceDesignatorDto> updateCoordinates(
            @PathVariable UUID id, 
            @RequestBody Map<String, Float> payload) {
        Float x = payload.get("locationX");
        Float y = payload.get("locationY");
        return ResponseEntity.ok(refDesService.updateCoordinates(id, x, y));
    }
}
