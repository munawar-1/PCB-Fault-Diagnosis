package com.example.pcbfault.entity;

import jakarta.persistence.*;
import lombok.*;

import java.util.UUID;

@Entity
@Table(name = "bill_of_materials")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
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
}
