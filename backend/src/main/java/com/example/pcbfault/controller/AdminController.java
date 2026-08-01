package com.example.pcbfault.controller;

import com.example.pcbfault.dto.TechnicianStatsDto;
import com.example.pcbfault.entity.User;
import com.example.pcbfault.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/admin")
@CrossOrigin(origins = "*")
public class AdminController {

    private final UserRepository userRepository;

    public AdminController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping("/technician-leaderboard")
    public ResponseEntity<List<TechnicianStatsDto>> getTechnicianLeaderboard() {
        List<User> technicians = userRepository.findByRole("ROLE_TECHNICIAN");
        
        List<TechnicianStatsDto> leaderboard = technicians.stream()
            .map(user -> new TechnicianStatsDto(user.getUsername(), user.getBoardsFixed(), user.getAiContributions()))
            .sorted((a, b) -> {
                int aiCompare = Integer.compare(b.getAiContributions(), a.getAiContributions());
                if (aiCompare != 0) {
                    return aiCompare;
                }
                return Integer.compare(b.getBoardsFixed(), a.getBoardsFixed());
            })
            .collect(Collectors.toList());

        return ResponseEntity.ok(leaderboard);
    }
}
