package com.civicsense.incident.service;

import com.civicsense.incident.dto.IncidentRequest;
import com.civicsense.incident.dto.IncidentResponse;
import com.civicsense.incident.model.*;
import com.civicsense.incident.repository.IncidentRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.time.Instant;
import java.util.Map;
import java.util.Optional;
import java.util.Random;

@Service
public class IncidentService {

    private final IncidentRepository incidentRepository;
    private final RestTemplate restTemplate = new RestTemplate();
    private final Random random = new Random();

    @Value("${civicsense.ml.service-url:http://localhost:8000}")
    private String mlServiceUrl;

    @Value("${civicsense.ml.mock-enabled:true}")
    private boolean mockMlEnabled;

    public IncidentService(IncidentRepository incidentRepository) {
        this.incidentRepository = incidentRepository;
    }

    @Transactional
    public IncidentResponse createIncident(IncidentRequest req) {
        String id = String.format("CS-2026-%05d", random.nextInt(90000) + 10000);

        Location location = new Location(
                req.getLatitude(),
                req.getLongitude(),
                req.getAddress() != null ? req.getAddress() : "Location near Ward Central",
                req.getLandmark() != null ? req.getLandmark() : "City Center",
                req.getWardCode() != null ? req.getWardCode() : "WARD-12"
        );

        Incident incident = new Incident(
                id,
                req.getTitle(),
                req.getDescription(),
                req.getCategory(),
                location,
                req.getImageUrl() != null ? req.getImageUrl() : "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800",
                req.getReporterEmail() != null ? req.getReporterEmail() : "citizen@example.com"
        );

        // Analyze via ML heuristics or service
        evaluateMlScores(incident);

        incident.setStatus(IncidentStatus.VERIFIED);
        incidentRepository.save(incident);

        return new IncidentResponse(incident);
    }

    private void evaluateMlScores(Incident incident) {
        // Evaluate based on category and parameters
        switch (incident.getCategory()) {
            case POTHOLE -> {
                incident.setSeverity(SeverityLevel.CRITICAL);
                incident.setRiskScore(91.0);
                incident.setPriorityScore(94);
            }
            case WATERLOGGING -> {
                incident.setSeverity(SeverityLevel.HIGH);
                incident.setRiskScore(84.0);
                incident.setPriorityScore(88);
            }
            case DAMAGED_ROAD -> {
                incident.setSeverity(SeverityLevel.HIGH);
                incident.setRiskScore(79.0);
                incident.setPriorityScore(82);
            }
            case BROKEN_STREETLIGHT -> {
                incident.setSeverity(SeverityLevel.MEDIUM);
                incident.setRiskScore(68.0);
                incident.setPriorityScore(72);
            }
            case GARBAGE_ACCUMULATION, OVERFLOWING_BIN -> {
                incident.setSeverity(SeverityLevel.MEDIUM);
                incident.setRiskScore(62.0);
                incident.setPriorityScore(65);
            }
            default -> {
                incident.setSeverity(SeverityLevel.LOW);
                incident.setRiskScore(42.0);
                incident.setPriorityScore(45);
            }
        }
    }

    public Page<IncidentResponse> getAllIncidents(Pageable pageable) {
        return incidentRepository.findAll(pageable).map(IncidentResponse::new);
    }

    public Optional<IncidentResponse> getIncidentById(String id) {
        return incidentRepository.findById(id).map(IncidentResponse::new);
    }

    @Transactional
    public Optional<IncidentResponse> updateStatus(String id, IncidentStatus status) {
        return incidentRepository.findById(id).map(incident -> {
            incident.setStatus(status);
            incident.setUpdatedAt(Instant.now());
            incidentRepository.save(incident);
            return new IncidentResponse(incident);
        });
    }
}
