package com.example.pcbfault.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PcbDesignDto {
    private UUID id;
    private String name;
    private String description;
    private LocalDateTime createdAt;
}
