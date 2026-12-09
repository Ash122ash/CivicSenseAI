package com.civicsense.incident.service;

import com.civicsense.incident.dto.IncidentRequest;
import com.civicsense.incident.dto.IncidentResponse;
import com.civicsense.incident.model.*;
import com.civicsense.incident.repository.IncidentRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Optional;
import java.util.Random;

@Service
public class IncidentService {

    private final IncidentRepository incidentRepository;
    private final AsyncAiVerificationService asyncAiService;
    private final Random random = new Random();

    public IncidentService(IncidentRepository incidentRepository,
                           AsyncAiVerificationService asyncAiService) {
        this.incidentRepository = incidentRepository;
        this.asyncAiService = asyncAiService;
    }

    public IncidentResponse createIncident(IncidentRequest req) {
        String id = String.format("CS-2026-%05d", random.nextInt(90000) + 10000);

        Location location = new Location(
                req.getLatitude(),
                req.getLongitude(),
                req.getAddress() != null ? req.getAddress() : "Location near Ward Central",
                req.getLandmark() != null ? req.getLandmark() : "City Center",
                req.getWardCode() != null ? req.getWardCode() : "WARD-12",
                req.getDeviceLatitude() != null ? req.getDeviceLatitude() : req.getLatitude(),
                req.getDeviceLongitude() != null ? req.getDeviceLongitude() : req.getLongitude(),
                req.getIsDifferentLocation() != null ? req.getIsDifferentLocation() : false
        );

        Incident incident = new Incident(
                id,
                req.getTitle(),
                req.getDescription(),
                req.getCategory(),
                location,
                req.getImageUrl() != null ? req.getImageUrl() : "",
                req.getReporterEmail() != null ? req.getReporterEmail() : "citizen@example.com"
        );

        boolean hasImage = incident.getImageUrl() != null && !incident.getImageUrl().isBlank();
        if (hasImage) {
            incident.setStatus(IncidentStatus.ANALYZING);
            incident.setAiProcessingStatus("QUEUED");
            incident.setAiAssessment("INCONCLUSIVE");
            incident.setAiExplanation("Queued for ONNX computer vision verification.");
        } else {
            asyncAiService.applyHeuristicFallback(incident, "No photograph provided; routed to manual triage.");
        }

        incidentRepository.save(incident);

        if (hasImage) {
            asyncAiService.verifyIncidentAsync(id);
        }

        return new IncidentResponse(incident);
    }

    public Page<IncidentResponse> getIncidents(Pageable pageable, String reporterEmail) {
        if (reporterEmail != null && !reporterEmail.isBlank()) {
            return incidentRepository.findByReporterEmail(reporterEmail.trim(), pageable).map(IncidentResponse::new);
        }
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

    public Optional<IncidentResponse> updateCategory(String id, IncidentCategory category) {
        Optional<Incident> opt = incidentRepository.findById(id);
        if (opt.isEmpty()) return Optional.empty();
        Incident incident = opt.get();
        incident.setCategory(category);
        incident.setUpdatedAt(Instant.now());
        if (incident.getImageUrl() != null && !incident.getImageUrl().isBlank()) {
            incident.setAiProcessingStatus("QUEUED");
            incidentRepository.save(incident);
            asyncAiService.runVerificationSync(incident);
            return incidentRepository.findById(id).map(IncidentResponse::new);
        } else {
            asyncAiService.applyHeuristicFallback(incident, "Category updated without photograph.");
            incidentRepository.save(incident);
            return Optional.of(new IncidentResponse(incident));
        }
    }

    @Transactional
    public Optional<IncidentResponse> reviewIncident(String id, IncidentCategory category, IncidentStatus status, String notes) {
        return incidentRepository.findById(id).map(incident -> {
            if (category != null) {
                incident.setCategory(category);
            }
            if (status != null) {
                incident.setStatus(status);
            }
            if (notes != null && !notes.isBlank()) {
                incident.setAiExplanation(
                        (incident.getAiExplanation() != null ? incident.getAiExplanation() + " | " : "")
                                + "Admin Review: " + notes
                );
            }
            incident.setUpdatedAt(Instant.now());
            incidentRepository.save(incident);
            return new IncidentResponse(incident);
        });
    }
}
