package com.civicsense.user.controller;

import com.civicsense.user.model.Role;
import com.civicsense.user.model.User;
import com.civicsense.user.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/v1/users")
public class UserController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserController(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getUsers() {
        List<User> users = userRepository.findAll();
        List<Map<String, Object>> result = new ArrayList<>();

        for (User u : users) {
            Map<String, Object> map = new HashMap<>();
            map.put("id", u.getId() != null ? u.getId().toString() : "u-" + u.getEmail());
            map.put("email", u.getEmail());
            map.put("fullName", u.getFullName());
            map.put("role", u.getRole().name());
            map.put("wardId", u.getWardId() != null ? u.getWardId() : "WARD-12");
            map.put("department", u.getDepartment() != null ? u.getDepartment() : "General Operations");
            map.put("phone", u.getPhoneNumber() != null ? u.getPhoneNumber() : "+91 98450 00000");
            map.put("status", u.getStatus() != null ? u.getStatus() : (u.isActive() ? "ACTIVE" : "INACTIVE"));
            map.put("activeTasksCount", u.getActiveTasksCount() != null ? u.getActiveTasksCount() : 0);
            map.put("lastActive", "Active in system");
            result.add(map);
        }

        return ResponseEntity.ok(result);
    }

    @PostMapping
    public ResponseEntity<?> createUser(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        String fullName = body.get("fullName");
        String roleStr = body.getOrDefault("role", "FIELD_WORKER");
        String wardId = body.getOrDefault("wardId", "WARD-12");
        String department = body.getOrDefault("department", "Road Maintenance");
        String phone = body.getOrDefault("phone", "+91 98450 11111");

        if (email == null || email.isBlank() || fullName == null || fullName.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Email and full name are required."));
        }

        if (userRepository.findByEmail(email).isPresent()) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error", "User with this email already exists."));
        }

        Role role;
        try {
            role = Role.valueOf(roleStr);
        } catch (Exception e) {
            role = Role.FIELD_WORKER;
        }

        User newUser = new User(email, passwordEncoder.encode("Password123!"), fullName, role, wardId);
        newUser.setDepartment(department);
        newUser.setPhoneNumber(phone);
        newUser.setStatus("ACTIVE");
        newUser.setActiveTasksCount(0);

        userRepository.save(newUser);

        Map<String, Object> res = new HashMap<>();
        res.put("id", newUser.getId().toString());
        res.put("email", newUser.getEmail());
        res.put("fullName", newUser.getFullName());
        res.put("role", newUser.getRole().name());
        res.put("wardId", newUser.getWardId());
        res.put("department", newUser.getDepartment());
        res.put("phone", newUser.getPhoneNumber());
        res.put("status", newUser.getStatus());
        res.put("activeTasksCount", 0);

        return ResponseEntity.status(HttpStatus.CREATED).body(res);
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(@PathVariable String id, @RequestParam String status) {
        Optional<User> userOpt;
        try {
            userOpt = userRepository.findById(UUID.fromString(id));
        } catch (Exception e) {
            userOpt = userRepository.findByEmail(id);
        }

        if (userOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        User user = userOpt.get();
        user.setStatus(status);
        user.setActive("ACTIVE".equalsIgnoreCase(status));
        userRepository.save(user);

        return ResponseEntity.ok(Map.of("id", user.getId().toString(), "status", status));
    }

    @PatchMapping("/{id}/ward")
    public ResponseEntity<?> updateWard(@PathVariable String id, @RequestParam String wardId) {
        Optional<User> userOpt;
        try {
            userOpt = userRepository.findById(UUID.fromString(id));
        } catch (Exception e) {
            userOpt = userRepository.findByEmail(id);
        }

        if (userOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        User user = userOpt.get();
        user.setWardId(wardId);
        userRepository.save(user);

        return ResponseEntity.ok(Map.of("id", user.getId().toString(), "wardId", wardId));
    }
}
