package com.example.pcbfault.service;

import com.example.pcbfault.dto.ReferenceDesignatorDto;
import com.example.pcbfault.entity.ReferenceDesignator;
import com.example.pcbfault.repository.ReferenceDesignatorRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class ReferenceDesignatorService {

    private final ReferenceDesignatorRepository refDesRepository;

    public ReferenceDesignatorService(ReferenceDesignatorRepository refDesRepository) {
        this.refDesRepository = refDesRepository;
    }

    public List<ReferenceDesignatorDto> getByPcbDesignId(UUID pcbDesignId) {
        return refDesRepository.findByPcbDesignId(pcbDesignId).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public ReferenceDesignatorDto updateCoordinates(UUID id, Float x, Float y) {
        ReferenceDesignator refDes = refDesRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Reference Designator not found"));
        
        refDes.setLocationX(x);
        refDes.setLocationY(y);
        
        return mapToDto(refDesRepository.save(refDes));
    }

    private ReferenceDesignatorDto mapToDto(ReferenceDesignator entity) {
        ReferenceDesignatorDto dto = new ReferenceDesignatorDto();
        dto.setId(entity.getId());
        dto.setRefDes(entity.getRefDes());
        if (entity.getBom() != null) {
            dto.setComponentName(entity.getBom().getComponentName());
            dto.setPartNumber(entity.getBom().getPartNumber());
        }
        dto.setLocationX(entity.getLocationX());
        dto.setLocationY(entity.getLocationY());
        return dto;
    }
}
