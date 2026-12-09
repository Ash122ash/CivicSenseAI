package com.civicsense.incident.controller;

import com.civicsense.incident.dto.IncidentRequest;
import com.civicsense.incident.dto.IncidentResponse;
import com.civicsense.incident.model.IncidentCategory;
import com.civicsense.incident.model.IncidentStatus;
import com.civicsense.incident.service.AsyncAiVerificationService;
import com.civicsense.incident.service.IncidentService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/incidents")
public class IncidentController {

    private final IncidentService incidentService;
    private final AsyncAiVerificationService asyncAiService;

    public IncidentController(IncidentService incidentService, AsyncAiVerificationService asyncAiService) {
        this.incidentService = incidentService;
        this.asyncAiService = asyncAiService;
    }

    @PostMapping
    public ResponseEntity<IncidentResponse> createIncident(@Valid @RequestBody IncidentRequest request) {
        IncidentResponse response = incidentService.createIncident(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping
    public ResponseEntity<Page<IncidentResponse>> getIncidents(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "desc") String direction,
            @RequestParam(required = false) String reporterEmail
    ) {
        Sort sort = direction.equalsIgnoreCase("asc") ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Page<IncidentResponse> responses = incidentService.getIncidents(PageRequest.of(page, size, sort), reporterEmail);
        return ResponseEntity.ok(responses);
    }

    @GetMapping("/{id}")
    public ResponseEntity<IncidentResponse> getIncidentById(@PathVariable String id) {
        return incidentService.getIncidentById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{id}/ai-status")
    public ResponseEntity<Map<String, Object>> getAiVerificationStatus(@PathVariable String id) {
        return incidentService.getIncidentById(id).map(inc -> {
            String proc = inc.getAiProcessingStatus() != null ? inc.getAiProcessingStatus() : "COMPLETED";
            String stage = switch (proc) {
                case "QUEUED" -> "IMAGE RECEIVED";
                case "PROCESSING" -> "ANALYSING IMAGE";
                case "COMPLETED", "NEEDS_REVIEW", "FAILED" -> "COMPLETED";
                default -> "ANALYSING IMAGE";
            };
            Map<String, Object> body = new HashMap<>();
            body.put("incidentId", inc.getId());
            body.put("status", inc.getStatus().name());
            body.put("aiProcessingStatus", proc);
            body.put("aiAssessment", inc.getAiAssessment());
            body.put("aiExplanation", inc.getAiExplanation());
            body.put("currentStage", stage);
            body.put("aiModelName", inc.getAiModelName());
            body.put("inferenceTimeMs", inc.getInferenceTimeMs());
            body.put("annotatedImageUrl", inc.getAnnotatedImageUrl());
            return ResponseEntity.ok(body);
        }).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/{id}/reanalyze")
    public ResponseEntity<Map<String, String>> reanalyzeIncident(@PathVariable String id) {
        if (incidentService.getIncidentById(id).isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        asyncAiService.verifyIncidentAsync(id);
        return ResponseEntity.accepted().body(Map.of("incidentId", id, "aiProcessingStatus", "QUEUED"));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<IncidentResponse> updateStatus(
            @PathVariable String id,
            @RequestParam IncidentStatus status
    ) {
        return incidentService.updateStatus(id, status)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PatchMapping("/{id}/category")
    public ResponseEntity<IncidentResponse> updateCategory(
            @PathVariable String id,
            @RequestParam IncidentCategory category
    ) {
        return incidentService.updateCategory(id, category)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/{id}/review")
    public ResponseEntity<IncidentResponse> reviewIncident(
            @PathVariable String id,
            @RequestParam(required = false) IncidentCategory category,
            @RequestParam(required = false) IncidentStatus status,
            @RequestParam(required = false) String notes
    ) {
        return incidentService.reviewIncident(id, category, status, notes)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}
