package com.example.pcbfault.service;

import com.example.pcbfault.dto.PcbDesignDto;
import com.example.pcbfault.entity.PcbDesign;
import com.example.pcbfault.repository.PcbDesignRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BlueprintService {

    private final PcbDesignRepository pcbDesignRepository;

    public List<PcbDesignDto> getAllPcbDesigns() {
        return pcbDesignRepository.findAll().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public PcbDesignDto createPcbDesign(PcbDesignDto dto) {
        PcbDesign pcbDesign = PcbDesign.builder()
                .name(dto.getName())
                .description(dto.getDescription())
                .build();
        
        PcbDesign saved = pcbDesignRepository.save(pcbDesign);
        return mapToDto(saved);
    }

    private PcbDesignDto mapToDto(PcbDesign entity) {
        return PcbDesignDto.builder()
                .id(entity.getId())
                .name(entity.getName())
                .description(entity.getDescription())
                .createdAt(entity.getCreatedAt())
                .build();
    }
}
