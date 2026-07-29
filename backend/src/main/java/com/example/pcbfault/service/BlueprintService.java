package com.example.pcbfault.service;

import com.example.pcbfault.dto.PcbDesignDto;
import com.example.pcbfault.entity.PcbDesign;
import com.example.pcbfault.repository.PcbDesignRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class BlueprintService {

    private final PcbDesignRepository pcbDesignRepository;

    public BlueprintService(PcbDesignRepository pcbDesignRepository) {
        this.pcbDesignRepository = pcbDesignRepository;
    }

    public List<PcbDesignDto> getAllPcbDesigns() {
        return pcbDesignRepository.findAll().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public PcbDesignDto createPcbDesign(PcbDesignDto dto) {
        PcbDesign pcbDesign = new PcbDesign();
        pcbDesign.setName(dto.getName());
        pcbDesign.setDescription(dto.getDescription());
        
        PcbDesign saved = pcbDesignRepository.save(pcbDesign);
        return mapToDto(saved);
    }

    private PcbDesignDto mapToDto(PcbDesign entity) {
        PcbDesignDto dto = new PcbDesignDto();
        dto.setId(entity.getId());
        dto.setName(entity.getName());
        dto.setDescription(entity.getDescription());
        dto.setCreatedAt(entity.getCreatedAt());
        return dto;
    }
}
