package com.example.pcbfault;

import com.example.pcbfault.entity.PcbDesign;
import com.example.pcbfault.entity.TestPoint;
import com.example.pcbfault.entity.BillOfMaterials;
import com.example.pcbfault.entity.ReferenceDesignator;
import com.example.pcbfault.repository.PcbDesignRepository;
import com.example.pcbfault.repository.TestPointRepository;
import com.example.pcbfault.repository.BillOfMaterialsRepository;
import com.example.pcbfault.repository.ReferenceDesignatorRepository;
import com.example.pcbfault.repository.UserRepository;
import com.example.pcbfault.dto.RepairNoteDto;
import com.example.pcbfault.service.RepairRecommendationService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class DataSeeder implements CommandLineRunner {

    private final PcbDesignRepository pcbDesignRepository;
    private final TestPointRepository testPointRepository;
    private final BillOfMaterialsRepository bomRepository;
    private final ReferenceDesignatorRepository refDesRepository;
    private final RepairRecommendationService recommendationService;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(UserRepository userRepository, 
                      PasswordEncoder passwordEncoder,
                      PcbDesignRepository pcbDesignRepository,
                      TestPointRepository testPointRepository, 
                      BillOfMaterialsRepository bomRepository,
                      ReferenceDesignatorRepository refDesRepository,
                      RepairRecommendationService recommendationService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.pcbDesignRepository = pcbDesignRepository;
        this.testPointRepository = testPointRepository;
        this.bomRepository = bomRepository;
        this.refDesRepository = refDesRepository;
        this.recommendationService = recommendationService;
    }

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        
        System.out.println("👤 Seeding/Updating Users...");
        
        com.example.pcbfault.entity.User admin = userRepository.findByUsername("admin")
                .orElse(new com.example.pcbfault.entity.User("admin", "", "ROLE_ADMIN"));
        admin.setPassword(passwordEncoder.encode("password"));
        userRepository.save(admin);

        com.example.pcbfault.entity.User tech = userRepository.findByUsername("tech")
                .orElse(new com.example.pcbfault.entity.User("tech", "", "ROLE_TECHNICIAN"));
        tech.setPassword(passwordEncoder.encode("password"));
        userRepository.save(tech);
        if (recommendationService.getRecommendationCount() == 0) {
            System.out.println("🌱 Seeding Hackathon Demo Data...");

            // 1. Create PCB Design
            PcbDesign design = new PcbDesign();
            design.setName("Intel Core Motherboard V2");
            design.setDescription("Standard ATX motherboard for consumer desktops.");
            design = pcbDesignRepository.save(design);

            // 2. Create BOM and RefDes
            BillOfMaterials bom1 = new BillOfMaterials();
            bom1.setPcbDesign(design);
            bom1.setComponentName("10uF 16V Ceramic Capacitor");
            bom1.setPartNumber("CAP-10UF-16V");
            bom1 = bomRepository.save(bom1);

            BillOfMaterials bom2 = new BillOfMaterials();
            bom2.setPcbDesign(design);
            bom2.setComponentName("Intel CPU VRM Phase Controller");
            bom2.setPartNumber("VRM-INTEL-PH2");
            bom2 = bomRepository.save(bom2);

            ReferenceDesignator ref1 = new ReferenceDesignator();
            ref1.setPcbDesign(design);
            ref1.setBom(bom1);
            ref1.setRefDes("C45");
            ref1 = refDesRepository.save(ref1);

            ReferenceDesignator ref2 = new ReferenceDesignator();
            ref2.setPcbDesign(design);
            ref2.setBom(bom2);
            ref2.setRefDes("U12");
            ref2 = refDesRepository.save(ref2);

            // 3. Create Test Points
            TestPoint tpPower = new TestPoint();
            tpPower.setName("TP_USB3_FRONT_VBUS"); // using the actual name from the logs!
            tpPower.setPcbDesign(design);
            tpPower.setConnectedRefDes(ref1);
            tpPower = testPointRepository.save(tpPower);

            TestPoint tpCpu = new TestPoint();
            tpCpu.setName("TP_VRM_PHASE2"); // using the actual name from the logs!
            tpCpu.setPcbDesign(design);
            tpCpu.setConnectedRefDes(ref2);
            tpCpu = testPointRepository.save(tpCpu);

            // 3. Create AI Historical Repair Notes (Technician logs)
            System.out.println("🧠 Generating AI Vector Embeddings for historical data (this takes a few seconds)...");
            
            RepairNoteDto n1 = new RepairNoteDto();
            n1.setTestPointId(tpPower.getId());
            n1.setErrorCode("ERR-501");
            n1.setRepairText("Replaced blown capacitor C45 near the main voltage regulator.");
            recommendationService.saveRepairNote(n1);

            RepairNoteDto n2 = new RepairNoteDto();
            n2.setTestPointId(tpPower.getId());
            n2.setErrorCode("ERR-501-A");
            n2.setRepairText("Voltage spike detected. Replaced standard 5V LDO chip U12.");
            recommendationService.saveRepairNote(n2);

            RepairNoteDto n3 = new RepairNoteDto();
            n3.setTestPointId(tpCpu.getId());
            n3.setErrorCode("ERR-990");
            n3.setRepairText("CPU thermal throttling. Re-applied thermal paste and replaced cooling fan header.");
            recommendationService.saveRepairNote(n3);
            
            RepairNoteDto n4 = new RepairNoteDto();
            n4.setTestPointId(tpCpu.getId());
            n4.setErrorCode("ERR-990-B");
            n4.setRepairText("CPU socket bent pin. Carefully realigned pin 44 using tweezers under microscope.");
            recommendationService.saveRepairNote(n4);

            System.out.println("✅ Database Seeded successfully! AI is ready to go.");
        }
    }
}
