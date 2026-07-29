package com.example.pcbfault.entity;

import jakarta.persistence.*;
import java.util.UUID;

@Entity
@Table(name = "test_point")
public class TestPoint {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pcb_design_id", nullable = false)
    private PcbDesign pcbDesign;

    @Column(nullable = false)
    private String name;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "connected_ref_des_id")
    private ReferenceDesignator connectedRefDes;

    public TestPoint() {}

    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }
    public PcbDesign getPcbDesign() { return pcbDesign; }
    public void setPcbDesign(PcbDesign pcbDesign) { this.pcbDesign = pcbDesign; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public ReferenceDesignator getConnectedRefDes() { return connectedRefDes; }
    public void setConnectedRefDes(ReferenceDesignator connectedRefDes) { this.connectedRefDes = connectedRefDes; }
}
