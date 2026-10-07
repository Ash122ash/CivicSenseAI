package com.civicsense.auth.dto;

import java.util.UUID;

public class AuthResponse {

    private String token;
    private String tokenType = "Bearer";
    private long expiresIn;
    private UserSummary user;

    public static class UserSummary {
        private UUID id;
        private String email;
        private String fullName;
        private String role;
        private String wardId;

        public UserSummary(UUID id, String email, String fullName, String role, String wardId) {
            this.id = id;
            this.email = email;
            this.fullName = fullName;
            this.role = role;
            this.wardId = wardId;
        }

        public UUID getId() { return id; }
        public String getEmail() { return email; }
        public String getFullName() { return fullName; }
        public String getRole() { return role; }
        public String getWardId() { return wardId; }
    }

    public AuthResponse(String token, long expiresIn, UserSummary user) {
        this.token = token;
        this.expiresIn = expiresIn;
        this.user = user;
    }

    public String getToken() { return token; }
    public String getTokenType() { return tokenType; }
    public long getExpiresIn() { return expiresIn; }
    public UserSummary getUser() { return user; }
}
