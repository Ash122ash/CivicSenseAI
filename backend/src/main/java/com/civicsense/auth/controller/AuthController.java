package com.civicsense.auth.controller;

import com.civicsense.auth.dto.AuthResponse;
import com.civicsense.auth.dto.LoginRequest;
import com.civicsense.config.JwtUtil;
import com.civicsense.user.model.Role;
import com.civicsense.user.model.User;
import com.civicsense.user.repository.UserRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthController(UserRepository userRepository,
                          PasswordEncoder passwordEncoder,
                          JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        Optional<User> userOpt = userRepository.findByEmail(request.getEmail());

        if (userOpt.isEmpty() || !passwordEncoder.matches(request.getPassword(), userOpt.get().getPasswordHash())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body("{\"error\": \"Invalid email or password\"}");
        }

        User user = userOpt.get();
        if (!user.isActive()) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("{\"error\": \"Account is deactivated\"}");
        }

        String token = jwtUtil.generateToken(user);
        AuthResponse.UserSummary summary = new AuthResponse.UserSummary(
                user.getId(),
                user.getEmail(),
                user.getFullName(),
                user.getRole().name(),
                user.getWardId()
        );

        return ResponseEntity.ok(new AuthResponse(token, 86400, summary));
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody java.util.Map<String, String> request) {
        String email = request.get("email");
        String password = request.getOrDefault("password", "Password123!");
        String fullName = request.get("fullName");
        String roleStr = request.getOrDefault("role", "CITIZEN");
        String wardId = request.getOrDefault("wardId", "WARD-12");
        String department = request.getOrDefault("department", "Resident Citizen");
        String phone = request.getOrDefault("phone", "+91 98000 00000");

        if (email == null || email.isBlank() || fullName == null || fullName.isBlank()) {
            return ResponseEntity.badRequest().body(java.util.Map.of("error", "Email and full name are required."));
        }

        if (userRepository.findByEmail(email).isPresent()) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(java.util.Map.of("error", "An account with this email already exists."));
        }

        Role role;
        try {
            role = Role.valueOf(roleStr);
        } catch (Exception e) {
            role = Role.CITIZEN;
        }

        User newUser = new User(email, passwordEncoder.encode(password), fullName, role, wardId);
        newUser.setDepartment(department);
        newUser.setPhoneNumber(phone);
        newUser.setStatus("ACTIVE");
        newUser.setActiveTasksCount(0);
        userRepository.save(newUser);

        String token = jwtUtil.generateToken(newUser);
        AuthResponse.UserSummary summary = new AuthResponse.UserSummary(
                newUser.getId(),
                newUser.getEmail(),
                newUser.getFullName(),
                newUser.getRole().name(),
                newUser.getWardId()
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(new AuthResponse(token, 86400, summary));
    }
}
