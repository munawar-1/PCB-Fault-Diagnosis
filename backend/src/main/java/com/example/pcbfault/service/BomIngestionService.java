package com.example.pcbfault.service;

import com.example.pcbfault.entity.BillOfMaterials;
import com.example.pcbfault.entity.PcbDesign;
import com.example.pcbfault.entity.ReferenceDesignator;
import com.example.pcbfault.repository.BillOfMaterialsRepository;
import com.example.pcbfault.repository.PcbDesignRepository;
import com.example.pcbfault.repository.ReferenceDesignatorRepository;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVRecord;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStreamReader;
import java.io.Reader;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class BomIngestionService {

    private final PcbDesignRepository pcbDesignRepository;
    private final BillOfMaterialsRepository bomRepository;
    private final ReferenceDesignatorRepository refDesRepository;

    public BomIngestionService(PcbDesignRepository pcbDesignRepository,
                               BillOfMaterialsRepository bomRepository,
                               ReferenceDesignatorRepository refDesRepository) {
        this.pcbDesignRepository = pcbDesignRepository;
        this.bomRepository = bomRepository;
        this.refDesRepository = refDesRepository;
    }

    @Transactional
    public int processBomCsv(UUID pcbDesignId, MultipartFile file) throws IOException {
        PcbDesign pcbDesign = pcbDesignRepository.findById(pcbDesignId)
                .orElseThrow(() -> new RuntimeException("PCB Design not found"));

        CSVFormat inputFormat = CSVFormat.DEFAULT.builder()
                .setHeader()
                .setSkipHeaderRecord(true)
                .setIgnoreHeaderCase(true)
                .setTrim(true)
                .build();

        int processedCount = 0;

        try (
            Reader reader = new InputStreamReader(file.getInputStream());
            CSVParser csvParser = new CSVParser(reader, inputFormat)
        ) {
            List<String> headers = csvParser.getHeaderNames();

            for (CSVRecord record : csvParser) {
                String componentName = extractValue(record, headers, "Component_Name", "Component", "Name", "Description");
                String partNumber = extractValue(record, headers, "Part_Number", "PartNumber", "PN");
                String refDesStr = extractValue(record, headers, "Reference_Designator", "Ref_Des", "RefDes", "Designator");

                if (componentName.isEmpty() && refDesStr.isEmpty()) continue; // Skip empty rows

                // 1. Get or create BillOfMaterials
                BillOfMaterials bom = bomRepository.findFirstByComponentNameAndPartNumberAndPcbDesignId(componentName, partNumber, pcbDesignId)
                        .orElseGet(() -> {
                            BillOfMaterials newBom = new BillOfMaterials();
                            newBom.setPcbDesign(pcbDesign);
                            newBom.setComponentName(componentName);
                            newBom.setPartNumber(partNumber);
                            return bomRepository.save(newBom);
                        });

                // 2. Get or create ReferenceDesignator
                if (!refDesStr.isEmpty()) {
                    Optional<ReferenceDesignator> existingRefDes = refDesRepository.findFirstByRefDesAndPcbDesignId(refDesStr, pcbDesignId);
                    if (existingRefDes.isEmpty()) {
                        ReferenceDesignator refDes = new ReferenceDesignator();
                        refDes.setPcbDesign(pcbDesign);
                        refDes.setBom(bom);
                        refDes.setRefDes(refDesStr);
                        refDesRepository.save(refDes);
                        processedCount++;
                    }
                }
            }
        }

        return processedCount;
    }

    private String extractValue(CSVRecord record, List<String> headers, String... possibleNames) {
        for (String name : possibleNames) {
            for (String header : headers) {
                if (header.equalsIgnoreCase(name)) {
                    return record.get(header).trim();
                }
            }
        }
        return "";
    }
}
