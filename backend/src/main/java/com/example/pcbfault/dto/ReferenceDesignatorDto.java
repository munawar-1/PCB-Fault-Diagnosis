package com.example.pcbfault.dto;

import java.util.UUID;

public class ReferenceDesignatorDto {
    private UUID id;
    private String refDes;
    private String componentName;
    private String partNumber;
    private Float locationX;
    private Float locationY;

    public ReferenceDesignatorDto() {}

    public ReferenceDesignatorDto(UUID id, String refDes, String componentName, String partNumber, Float locationX, Float locationY) {
        this.id = id;
        this.refDes = refDes;
        this.componentName = componentName;
        this.partNumber = partNumber;
        this.locationX = locationX;
        this.locationY = locationY;
    }

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public String getRefDes() { return refDes; }
    public void setRefDes(String refDes) { this.refDes = refDes; }
    public String getComponentName() { return componentName; }
    public void setComponentName(String componentName) { this.componentName = componentName; }
    public String getPartNumber() { return partNumber; }
    public void setPartNumber(String partNumber) { this.partNumber = partNumber; }
    public Float getLocationX() { return locationX; }
    public void setLocationX(Float locationX) { this.locationX = locationX; }
    public Float getLocationY() { return locationY; }
    public void setLocationY(Float locationY) { this.locationY = locationY; }
}
