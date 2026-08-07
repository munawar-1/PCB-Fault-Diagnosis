package com.example.pcbfault.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpEntity;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.util.List;
import java.util.Map;
import java.util.HashMap;

@Service
public class LlmGenerationService {

    @Value("${gemini.api.key}")
    private String geminiApiKey;

    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    public String generateDetailedRepairGuide(String errorCode, String symptom, String testPoint, String historicalFix) {
        if (geminiApiKey == null || geminiApiKey.isEmpty() || geminiApiKey.equals("YOUR_FREE_GEMINI_API_KEY_HERE")) {
            return generateMockDetailedGuide(errorCode, symptom, testPoint, historicalFix) + "\n\n*(DEBUG: API key check failed. Key is [" + geminiApiKey + "])*";
        }

        try {
            String url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key="
                    + geminiApiKey;

            String prompt = "You are an expert PCB diagnostic engineer and technician. "
                    + "I have a PCB with a reported error.\n"
                    + "Error Code: " + errorCode + "\n"
                    + "Symptom: " + symptom + "\n"
                    + "Test Point / Component: " + testPoint + "\n"
                    + "Historical Fix (Short Note): " + historicalFix + "\n\n"
                    + "Take this short historical fix and expand it into a highly detailed, professional, step-by-step diagnostic and repair guide in Markdown format.\n"
                    + "Include the following sections:\n"
                    + "### [!] Safety Warning\n"
                    + "### [->] Root Cause Analysis\n"
                    + "### [?] Diagnostic Steps\n"
                    + "### [*] Repair Procedure\n"
                    + "### [+] Verification Tests\n"
                    + "Make the steps practical and technical (mention multimeters, oscilloscopes, soldering, etc where relevant). Do not hallucinate a different fix, just elaborate on the historical fix.";

            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("contents", List.of(
                    Map.of("parts", List.of(
                            Map.of("text", prompt)))));

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<String> entity = new HttpEntity<>(objectMapper.writeValueAsString(requestBody), headers);

            ResponseEntity<String> response = restTemplate.postForEntity(url, entity, String.class);
            String rawBody = response.getBody();
            System.out.println("GEMINI RESPONSE: " + rawBody);

            Map<String, Object> responseMap = objectMapper.readValue(rawBody, Map.class);
            List<Map<String, Object>> candidates = (List<Map<String, Object>>) responseMap.get("candidates");
            if (candidates != null && !candidates.isEmpty()) {
                Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
                if (content != null) {
                    List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
                    if (parts != null && !parts.isEmpty()) {
                        return (String) parts.get(0).get("text");
                    }
                }
            }

            return generateMockDetailedGuide(errorCode, symptom, testPoint, historicalFix) + "\n\n*(DEBUG: Parsed successfully but no text found in candidates. Raw: " + rawBody + ")*";

        } catch (Exception e) {
            e.printStackTrace();
            return generateMockDetailedGuide(errorCode, symptom, testPoint, historicalFix)
                    + "\n\n*(Note: LLM generation failed, showing template instead. Error: " + e.getMessage() + ")*";
        }
    }

    private String generateMockDetailedGuide(String errorCode, String symptom, String testPoint, String historicalFix) {
        return "### [!] Safety Warning\n" +
                "Ensure the PCB is disconnected from all power sources before attempting any board-level repairs. Use proper ESD precautions.\n\n"
                +
                "### [🔍] Root Cause Analysis\n" +
                "Historical analysis indicates the most likely root cause for error **" + errorCode
                + "** is failure or degradation near test point **" + testPoint
                + "** due to thermal or electrical stress.\n\n" +
                "### [?] Diagnostic Steps\n" +
                "1. Use a digital multimeter to measure the voltage or continuity at test point **" + testPoint
                + "**.\n" +
                "2. Verify the symptoms reported: *" + symptom + "* (Error: **" + errorCode + "**).\n" +
                "3. Visually inspect the area around **" + testPoint
                + "** for burnt components, cold solder joints, or corrosion.\n\n" +
                "### [*] Repair Procedure\n" +
                "1. Pre-heat the PCB area if using a hot air rework station.\n" +
                "2. Proceed with the primary historical repair action:\n" +
                "   > **" + historicalFix + "**\n" +
                "3. Clean the area with isopropyl alcohol after soldering.\n\n" +
                "### [+] Verification Tests\n" +
                "1. Power on the board with a current-limited power supply.\n" +
                "2. Re-measure test point **" + testPoint + "** to ensure it reads within the expected specification.\n"
                +
                "3. Confirm the error **" + errorCode + "** is cleared from the diagnostic logs.";
    }
}
