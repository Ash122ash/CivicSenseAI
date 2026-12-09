package com.civicsense.incident.service;

import com.civicsense.incident.model.Incident;
import com.civicsense.incident.model.IncidentCategory;
import com.civicsense.incident.model.IncidentStatus;
import com.civicsense.incident.model.SeverityLevel;
import com.civicsense.incident.repository.IncidentRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.Instant;
import java.util.*;

@Service
public class AsyncAiVerificationService {

    private static final Logger log = LoggerFactory.getLogger(AsyncAiVerificationService.class);

    private final IncidentRepository incidentRepository;
    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();
    private final Path uploadDir = Paths.get("./uploads").toAbsolutePath().normalize();
    private final Path annotatedDir = uploadDir.resolve("annotated");

    @Value("${civicsense.ml.service-url:http://localhost:8000}")
    private String mlServiceUrl;

    public AsyncAiVerificationService(IncidentRepository incidentRepository) {
        this.incidentRepository = incidentRepository;
    }

    @EventListener(ApplicationReadyEvent.class)
    public void reconcileStrandedVerifications() {
        try {
            List<Incident> all = incidentRepository.findAll();
            for (Incident inc : all) {
                String st = inc.getAiProcessingStatus();
                if ("QUEUED".equals(st) || "PROCESSING".equals(st)) {
                    log.info("Auto-reconciling stranded AI verification on startup for {}", inc.getId());
                    applyHeuristicFallback(inc, "System restarted during AI queue; baseline triage applied.");
                    incidentRepository.save(inc);
                }
            }
        } catch (Exception e) {
            log.warn("Startup reconciliation notice: {}", e.getMessage());
        }
    }

    @Async("aiExecutor")
    public void verifyIncidentAsync(String incidentId) {
        Optional<Incident> opt = incidentRepository.findById(incidentId);
        if (opt.isEmpty()) return;

        Incident incident = opt.get();
        incident.setAiProcessingStatus("PROCESSING");
        if (incident.getStatus() == IncidentStatus.REPORTED) {
            incident.setStatus(IncidentStatus.ANALYZING);
        }
        incident.setUpdatedAt(Instant.now());
        incidentRepository.save(incident);

        runVerificationSync(incident);
    }

    public void runVerificationSync(Incident incident) {
        try {
            Map<String, Object> mlRequest = new HashMap<>();
            mlRequest.put("latitude", incident.getLocation() != null ? incident.getLocation().getLatitude() : 12.9716);
            mlRequest.put("longitude", incident.getLocation() != null ? incident.getLocation().getLongitude() : 77.5946);
            mlRequest.put("category_hint", incident.getCategory().name());
            mlRequest.put("road_classification", "ARTERIAL");
            mlRequest.put("historical_count", 3);

            // Prefer reading local uploaded bytes so ML service works regardless of host/port
            String imgUrl = incident.getImageUrl();
            String localB64 = tryReadLocalUploadAsBase64(imgUrl);
            if (localB64 != null) {
                mlRequest.put("image_base64", localB64);
            } else if (imgUrl != null && !imgUrl.isBlank()) {
                mlRequest.put("image_url", imgUrl);
            }

            Map<?, ?> mlResult = restTemplate.postForObject(
                    mlServiceUrl + "/api/v1/ml/analyze",
                    mlRequest,
                    Map.class
            );

            if (mlResult == null) {
                throw new IllegalStateException("Empty response from ML service");
            }

            // Re-fetch to avoid overwriting concurrent status transitions (e.g. ASSIGNED)
            Incident fresh = incidentRepository.findById(incident.getId()).orElse(incident);

            fresh.setAiModelId(asString(mlResult.get("model_id")));
            fresh.setAiModelName(asString(mlResult.get("model_name")));
            String procStatus = asString(mlResult.get("processing_status"));
            String assessment = asString(mlResult.get("assessment"));
            String explanation = asString(mlResult.get("explanation"));

            fresh.setAiProcessingStatus(procStatus != null ? procStatus : "COMPLETED");
            fresh.setAiAssessment(assessment != null ? assessment : "INCONCLUSIVE");
            fresh.setAiExplanation(explanation);

            Object infMs = mlResult.get("inference_time_ms");
            if (infMs instanceof Number n) {
                fresh.setInferenceTimeMs(n.doubleValue());
            }

            if (mlResult.get("detection") instanceof Map<?, ?> detection) {
                Object conf = detection.get("confidence");
                if (conf instanceof Number n) {
                    fresh.setConfidence(n.doubleValue());
                }
                Object boxes = detection.get("bounding_boxes");
                if (boxes != null) {
                    fresh.setDetectionsJson(objectMapper.writeValueAsString(boxes));
                }
            }

            if (mlResult.get("image_quality") != null) {
                fresh.setImageQualityJson(objectMapper.writeValueAsString(mlResult.get("image_quality")));
            }

            if (mlResult.get("severity") instanceof Map<?, ?> sev) {
                Object lvl = sev.get("level");
                if (lvl != null) {
                    try {
                        fresh.setSeverity(SeverityLevel.valueOf(lvl.toString()));
                    } catch (Exception ignored) {}
                }
            }

            if (mlResult.get("risk") instanceof Map<?, ?> risk) {
                Object score = risk.get("score");
                if (score instanceof Number n) {
                    fresh.setRiskScore(n.doubleValue());
                }
                Object shap = risk.get("shap_factors");
                if (shap != null) {
                    fresh.setShapFactorsJson(objectMapper.writeValueAsString(shap));
                }
            }

            if (mlResult.get("priority") instanceof Map<?, ?> pri) {
                Object pScore = pri.get("score");
                if (pScore instanceof Number n) fresh.setPriorityScore(n.intValue());
                Object sla = pri.get("sla_hours");
                if (sla instanceof Number n) fresh.setSlaHours(n.intValue());
                Object rec = pri.get("recommended_action");
                if (rec != null) fresh.setRecommendedAction(rec.toString());
            }

            String annotB64 = asString(mlResult.get("annotated_image_base64"));
            if (annotB64 != null && !annotB64.isBlank()) {
                Files.createDirectories(annotatedDir);
                String annotFile = "annotated_" + fresh.getId() + ".jpg";
                Path annotPath = annotatedDir.resolve(annotFile);
                Files.write(annotPath, Base64.getDecoder().decode(annotB64));
                fresh.setAnnotatedImageUrl(buildAnnotatedUrl(fresh.getImageUrl(), annotFile));
            }

            // Update lifecycle status only if still in pre-dispatch state
            if (fresh.getStatus() == IncidentStatus.REPORTED
                    || fresh.getStatus() == IncidentStatus.ANALYZING
                    || fresh.getStatus() == IncidentStatus.NEEDS_REVIEW) {
                if ("EVIDENCE_FOUND".equals(fresh.getAiAssessment())) {
                    fresh.setStatus(IncidentStatus.VERIFIED);
                } else if ("INCONCLUSIVE".equals(fresh.getAiAssessment()) || "NEEDS_REVIEW".equals(fresh.getAiProcessingStatus())) {
                    fresh.setStatus(IncidentStatus.NEEDS_REVIEW);
                } else {
                    fresh.setStatus(IncidentStatus.REPORTED);
                }
            }

            fresh.setUpdatedAt(Instant.now());
            incidentRepository.save(fresh);
            log.info("AI Verification finished for {} -> status={}, assessment={}",
                    fresh.getId(), fresh.getAiProcessingStatus(), fresh.getAiAssessment());

        } catch (Exception e) {
            log.warn("ML service analysis failed for {} ({}); applying fallback.", incident.getId(), e.getMessage());
            Incident fresh = incidentRepository.findById(incident.getId()).orElse(incident);
            applyHeuristicFallback(fresh, "ML inference unavailable; baseline category scoring applied pending manual triage.");
            incidentRepository.save(fresh);
        }
    }

    public String checkImageQualityJson(String imageUrl) {
        try {
            Map<String, Object> req = new HashMap<>();
            String localB64 = tryReadLocalUploadAsBase64(imageUrl);
            if (localB64 != null) {
                req.put("image_base64", localB64);
            } else if (imageUrl != null && !imageUrl.isBlank()) {
                req.put("image_url", imageUrl);
            } else {
                return null;
            }
            Map<?, ?> res = restTemplate.postForObject(mlServiceUrl + "/api/v1/ml/quality-check", req, Map.class);
            if (res != null) {
                return objectMapper.writeValueAsString(res);
            }
        } catch (Exception e) {
            log.debug("Optional quality check skipped: {}", e.getMessage());
        }
        return null;
    }

    public void applyHeuristicFallback(Incident incident, String explanationNote) {
        IncidentCategory cat = incident.getCategory();
        switch (cat) {
            case POTHOLE -> {
                incident.setSeverity(SeverityLevel.HIGH);
                incident.setRiskScore(78.0);
                incident.setPriorityScore(80);
                incident.setSlaHours(24);
                incident.setRecommendedAction("Inspect cavity and dispatch cold-mix patching crew if confirmed.");
            }
            case WATERLOGGING, WATER_PIPELINE_LEAKAGE -> {
                incident.setSeverity(SeverityLevel.HIGH);
                incident.setRiskScore(82.0);
                incident.setPriorityScore(84);
                incident.setSlaHours(24);
                incident.setRecommendedAction("Inspect site for drainage clearing or valve isolation.");
            }
            case DAMAGED_ROAD, BROKEN_STREETLIGHT -> {
                incident.setSeverity(SeverityLevel.MEDIUM);
                incident.setRiskScore(66.0);
                incident.setPriorityScore(68);
                incident.setSlaHours(48);
                incident.setRecommendedAction("Schedule field inspection and corrective repair.");
            }
            default -> {
                incident.setSeverity(SeverityLevel.MEDIUM);
                incident.setRiskScore(55.0);
                incident.setPriorityScore(58);
                incident.setSlaHours(72);
                incident.setRecommendedAction("Review citizen report and assign to scheduled ward route.");
            }
        }
        incident.setConfidence(0.0);
        incident.setAiProcessingStatus("NEEDS_REVIEW");
        incident.setAiAssessment("INCONCLUSIVE");
        incident.setAiExplanation(explanationNote);
        incident.setAiModelId("heuristic_triage_fallback");
        incident.setAiModelName("CivicSense Baseline Triage Guard");
        if (incident.getStatus() == IncidentStatus.ANALYZING || incident.getStatus() == IncidentStatus.REPORTED) {
            incident.setStatus(IncidentStatus.NEEDS_REVIEW);
        }
        incident.setUpdatedAt(Instant.now());
    }

    private String tryReadLocalUploadAsBase64(String imageUrl) {
        if (imageUrl == null || !imageUrl.contains("/uploads/")) return null;
        try {
            String filename = imageUrl.substring(imageUrl.lastIndexOf("/uploads/") + "/uploads/".length());
            if (filename.contains("..")) return null;
            Path p = uploadDir.resolve(filename).normalize();
            if (Files.exists(p) && Files.isRegularFile(p)) {
                byte[] bytes = Files.readAllBytes(p);
                return Base64.getEncoder().encodeToString(bytes);
            }
        } catch (Exception e) {
            log.debug("Could not read local upload {}: {}", imageUrl, e.getMessage());
        }
        return null;
    }

    private String buildAnnotatedUrl(String originalUrl, String annotFile) {
        if (originalUrl != null && originalUrl.contains("/uploads/")) {
            String prefix = originalUrl.substring(0, originalUrl.indexOf("/uploads/"));
            return prefix + "/uploads/annotated/" + annotFile;
        }
        return "/uploads/annotated/" + annotFile;
    }

    private String asString(Object obj) {
        return obj == null ? null : obj.toString();
    }
}
