package com.example.pcbfault.dto;

import java.time.LocalDateTime;
import java.util.UUID;

public class PcbDesignDto {
    private UUID id;
    private String name;
    private String description;
    private String arBlueprint;
    private String imagePath;
    private LocalDateTime createdAt;

    public PcbDesignDto() {}

    public PcbDesignDto(UUID id, String name, String description, String arBlueprint, String imagePath, LocalDateTime createdAt) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.arBlueprint = arBlueprint;
        this.imagePath = imagePath;
        this.createdAt = createdAt;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getArBlueprint() { return arBlueprint; }
    public void setArBlueprint(String arBlueprint) { this.arBlueprint = arBlueprint; }
    public String getImagePath() { return imagePath; }
    public void setImagePath(String imagePath) { this.imagePath = imagePath; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
