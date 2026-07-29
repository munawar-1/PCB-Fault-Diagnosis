package com.example.pcbfault.entity;

import jakarta.persistence.*;
import java.util.UUID;

@Entity
@Table(name = "bill_of_materials")
public class BillOfMaterials {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pcb_design_id", nullable = false)
    private PcbDesign pcbDesign;

    @Column(name = "component_name", nullable = false)
    private String componentName;

    @Column(name = "part_number")
    private String partNumber;

    public BillOfMaterials() {}

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public PcbDesign getPcbDesign() { return pcbDesign; }
    public void setPcbDesign(PcbDesign pcbDesign) { this.pcbDesign = pcbDesign; }
    public String getComponentName() { return componentName; }
    public void setComponentName(String componentName) { this.componentName = componentName; }
    public String getPartNumber() { return partNumber; }
    public void setPartNumber(String partNumber) { this.partNumber = partNumber; }
}
