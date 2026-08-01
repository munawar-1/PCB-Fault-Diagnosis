package com.example.pcbfault.controller;

import com.example.pcbfault.dto.PcbDesignDto;
import com.example.pcbfault.service.BlueprintService;
import com.example.pcbfault.service.BomIngestionService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/pcb-designs")
@CrossOrigin(origins = "*")
public class PcbDesignController {

    private final BlueprintService blueprintService;
    private final BomIngestionService bomIngestionService;

    public PcbDesignController(BlueprintService blueprintService, BomIngestionService bomIngestionService) {
        this.blueprintService = blueprintService;
        this.bomIngestionService = bomIngestionService;
    }

    @GetMapping
    public ResponseEntity<List<PcbDesignDto>> getAllPcbDesigns() {
        return ResponseEntity.ok(blueprintService.getAllPcbDesigns());
    }

    @GetMapping("/{id}")
    public ResponseEntity<PcbDesignDto> getPcbDesign(@PathVariable UUID id) {
        return ResponseEntity.ok(blueprintService.getPcbDesign(id));
    }

    @PostMapping
    public ResponseEntity<PcbDesignDto> createPcbDesign(@RequestBody PcbDesignDto pcbDesignDto) {
        return new ResponseEntity<>(blueprintService.createPcbDesign(pcbDesignDto), HttpStatus.CREATED);
    }

    @PostMapping("/{id}/blueprint")
    public ResponseEntity<PcbDesignDto> saveArBlueprint(@PathVariable UUID id, @RequestBody java.util.Map<String, String> payload) {
        String arBlueprintJson = payload.get("arBlueprint");
        return ResponseEntity.ok(blueprintService.saveArBlueprint(id, arBlueprintJson));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePcbDesign(@PathVariable UUID id) {
        blueprintService.deletePcbDesign(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/bom")
    public ResponseEntity<String> uploadBomCsv(@PathVariable UUID id, @RequestParam("file") MultipartFile file) {
        try {
            int rows = bomIngestionService.processBomCsv(id, file);
            return ResponseEntity.ok("Successfully parsed BOM and saved " + rows + " entries.");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Error processing BOM CSV: " + e.getMessage());
        }
    }

    @PostMapping("/{id}/image")
    public ResponseEntity<PcbDesignDto> uploadImage(@PathVariable UUID id, @RequestParam("file") MultipartFile file) {
        try {
            return ResponseEntity.ok(blueprintService.saveImage(id, file));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}
