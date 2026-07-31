package com.example.pcbfault.controller;

import com.example.pcbfault.dto.AuthRequest;
import com.example.pcbfault.dto.AuthResponse;
import com.example.pcbfault.entity.User;
import com.example.pcbfault.security.JwtUtil;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtUtil jwtUtil;

    public AuthController(AuthenticationManager authenticationManager, JwtUtil jwtUtil) {
        this.authenticationManager = authenticationManager;
        this.jwtUtil = jwtUtil;
    }

    @PostMapping("/login")
    public ResponseEntity<?> createAuthenticationToken(@RequestBody AuthRequest authRequest) throws Exception {

        Authentication authentication;
        try {
            System.out.println("Login attempt: username=" + authRequest.getUsername());
            authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(authRequest.getUsername(), authRequest.getPassword())
            );
            System.out.println("Authentication successful for: " + authRequest.getUsername());
        } catch (BadCredentialsException e) {
            System.out.println("Bad credentials for: " + authRequest.getUsername());
            throw new Exception("Incorrect username or password", e);
        } catch (Exception e) {
            System.out.println("Other authentication exception: " + e.getMessage());
            throw e;
        }

        User userDetails = (User) authentication.getPrincipal();

        final String jwt = jwtUtil.generateToken(userDetails);

        return ResponseEntity.ok(new AuthResponse(jwt, userDetails.getRole(), userDetails.getUsername()));
    }
}
