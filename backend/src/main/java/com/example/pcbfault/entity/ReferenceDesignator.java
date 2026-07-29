package com.example.pcbfault.entity;

import jakarta.persistence.*;
import java.util.UUID;

@Entity
@Table(name = "reference_designator")
public class ReferenceDesignator {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pcb_design_id", nullable = false)
    private PcbDesign pcbDesign;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "bom_id", nullable = false)
    private BillOfMaterials bom;

    @Column(name = "ref_des", nullable = false)
    private String refDes;

    @Column(name = "location_x")
    private Float locationX;

    @Column(name = "location_y")
    private Float locationY;

    public ReferenceDesignator() {}

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public PcbDesign getPcbDesign() { return pcbDesign; }
    public void setPcbDesign(PcbDesign pcbDesign) { this.pcbDesign = pcbDesign; }
    public BillOfMaterials getBom() { return bom; }
    public void setBom(BillOfMaterials bom) { this.bom = bom; }
    public String getRefDes() { return refDes; }
    public void setRefDes(String refDes) { this.refDes = refDes; }
    public Float getLocationX() { return locationX; }
    public void setLocationX(Float locationX) { this.locationX = locationX; }
    public Float getLocationY() { return locationY; }
    public void setLocationY(Float locationY) { this.locationY = locationY; }
}
