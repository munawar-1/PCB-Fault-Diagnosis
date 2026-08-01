package com.example.pcbfault.service;

import com.example.pcbfault.dto.PcbDesignDto;
import com.example.pcbfault.entity.PcbDesign;
import com.example.pcbfault.repository.PcbDesignRepository;
import com.example.pcbfault.repository.BillOfMaterialsRepository;
import com.example.pcbfault.repository.ReferenceDesignatorRepository;
import com.example.pcbfault.repository.TestPointRepository;
import com.example.pcbfault.repository.HistoricalRepairNoteRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;
import java.io.File;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.io.IOException;
import org.springframework.web.multipart.MultipartFile;
@Service
public class BlueprintService {

    private final PcbDesignRepository pcbDesignRepository;
    private final BillOfMaterialsRepository bomRepository;
    private final ReferenceDesignatorRepository refDesRepository;
    private final TestPointRepository testPointRepository;
    private final HistoricalRepairNoteRepository historicalRepairNoteRepository;

    public BlueprintService(PcbDesignRepository pcbDesignRepository,
                            BillOfMaterialsRepository bomRepository,
                            ReferenceDesignatorRepository refDesRepository,
                            TestPointRepository testPointRepository,
                            HistoricalRepairNoteRepository historicalRepairNoteRepository) {
        this.pcbDesignRepository = pcbDesignRepository;
        this.bomRepository = bomRepository;
        this.refDesRepository = refDesRepository;
        this.testPointRepository = testPointRepository;
        this.historicalRepairNoteRepository = historicalRepairNoteRepository;
    }

    public List<PcbDesignDto> getAllPcbDesigns() {
        return pcbDesignRepository.findAll().stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public PcbDesignDto getPcbDesign(UUID pcbDesignId) {
        PcbDesign pcbDesign = pcbDesignRepository.findById(pcbDesignId)
                .orElseThrow(() -> new RuntimeException("PCB Design not found"));
        return mapToDto(pcbDesign);
    }

    public PcbDesignDto createPcbDesign(PcbDesignDto dto) {
        PcbDesign pcbDesign = new PcbDesign();
        pcbDesign.setName(dto.getName());
        pcbDesign.setDescription(dto.getDescription());
        
        PcbDesign saved = pcbDesignRepository.save(pcbDesign);
        return mapToDto(saved);
    }

    @Transactional
    public PcbDesignDto saveArBlueprint(UUID pcbDesignId, String arBlueprintJson) {
        PcbDesign pcbDesign = pcbDesignRepository.findById(pcbDesignId)
                .orElseThrow(() -> new RuntimeException("PCB Design not found"));
        pcbDesign.setArBlueprint(arBlueprintJson);
        return mapToDto(pcbDesignRepository.save(pcbDesign));
    }

    @Transactional
    public PcbDesignDto saveImage(UUID pcbDesignId, MultipartFile file) throws IOException {
        PcbDesign pcbDesign = pcbDesignRepository.findById(pcbDesignId)
                .orElseThrow(() -> new RuntimeException("PCB Design not found"));

        String uploadDir = "./uploads/images/";
        File directory = new File(uploadDir);
        if (!directory.exists()) {
            directory.mkdirs();
        }

        String fileName = pcbDesignId.toString() + "_" + file.getOriginalFilename();
        Path filePath = Paths.get(uploadDir, fileName);
        Files.write(filePath, file.getBytes());

        String imagePath = "/uploads/images/" + fileName;
        pcbDesign.setImagePath(imagePath);

        return mapToDto(pcbDesignRepository.save(pcbDesign));
    }

    @Transactional
    public void deletePcbDesign(UUID pcbDesignId) {
        // Delete child relations first
        historicalRepairNoteRepository.deleteAll(historicalRepairNoteRepository.findByTestPointPcbDesignId(pcbDesignId));
        testPointRepository.deleteAll(testPointRepository.findByPcbDesignId(pcbDesignId));
        refDesRepository.deleteAll(refDesRepository.findByPcbDesignId(pcbDesignId));
        bomRepository.deleteAll(bomRepository.findByPcbDesignId(pcbDesignId));
        
        // Delete design itself
        pcbDesignRepository.deleteById(pcbDesignId);
        
        // Try deleting output reports folder if it exists
        File dir = new File("./output_reports/PCB_" + pcbDesignId.toString() + "/");
        if (dir.exists()) {
            deleteDirectory(dir);
        }
    }

    private void deleteDirectory(File directoryToBeDeleted) {
        File[] allContents = directoryToBeDeleted.listFiles();
        if (allContents != null) {
            for (File file : allContents) {
                deleteDirectory(file);
            }
        }
        directoryToBeDeleted.delete();
    }

    private PcbDesignDto mapToDto(PcbDesign entity) {
        PcbDesignDto dto = new PcbDesignDto();
        dto.setId(entity.getId());
        dto.setName(entity.getName());
        dto.setDescription(entity.getDescription());
        dto.setArBlueprint(entity.getArBlueprint());
        dto.setImagePath(entity.getImagePath());
        dto.setCreatedAt(entity.getCreatedAt());
        return dto;
    }
}
