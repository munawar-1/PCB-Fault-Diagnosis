package com.example.pcbfault.controller;

import com.example.pcbfault.dto.PcbDesignDto;
import com.example.pcbfault.service.BlueprintService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/pcb-designs")
@CrossOrigin(origins = "*")
public class PcbDesignController {

    private final BlueprintService blueprintService;

    public PcbDesignController(BlueprintService blueprintService) {
        this.blueprintService = blueprintService;
    }

    @GetMapping
    public ResponseEntity<List<PcbDesignDto>> getAllPcbDesigns() {
        return ResponseEntity.ok(blueprintService.getAllPcbDesigns());
    }

    @PostMapping
    public ResponseEntity<PcbDesignDto> createPcbDesign(@RequestBody PcbDesignDto pcbDesignDto) {
        return new ResponseEntity<>(blueprintService.createPcbDesign(pcbDesignDto), HttpStatus.CREATED);
    }
}
