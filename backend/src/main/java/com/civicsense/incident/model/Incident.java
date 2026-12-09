package com.civicsense.incident.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "incidents")
public class Incident {

    @Id
    @Column(length = 32)
    private String id; // e.g. CS-2026-00182

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private IncidentCategory category;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private IncidentStatus status = IncidentStatus.REPORTED;

    @Enumerated(EnumType.STRING)
    private SeverityLevel severity = SeverityLevel.MEDIUM;

    private Double riskScore = 50.0;
    private Integer priorityScore = 50;
    private Double confidence = 0.0;
    private Integer slaHours = 48;

    @Column(columnDefinition = "TEXT")
    private String recommendedAction;

    // AI Verification Audit Fields
    @Column(length = 32)
    private String aiProcessingStatus = "QUEUED"; // QUEUED, PROCESSING, COMPLETED, NEEDS_REVIEW, FAILED

    @Column(length = 32)
    private String aiAssessment = "INCONCLUSIVE"; // EVIDENCE_FOUND, NOT_DETECTED, INCONCLUSIVE

    @Column(columnDefinition = "TEXT")
    private String aiExplanation;

    @Column(length = 128)
    private String aiModelId;

    @Column(length = 255)
    private String aiModelName;

    @Column(columnDefinition = "TEXT")
    private String annotatedImageUrl;

    @Column(columnDefinition = "TEXT")
    private String detectionsJson;

    @Column(columnDefinition = "TEXT")
    private String imageQualityJson;

    @Column(columnDefinition = "TEXT")
    private String shapFactorsJson;

    private Double inferenceTimeMs;

    @Embedded
    private Location location;

    private String imageUrl;

    private String reporterEmail;

    private Instant createdAt = Instant.now();
    private Instant updatedAt = Instant.now();

    public Incident() {}

    public Incident(String id, String title, String description, IncidentCategory category,
                    Location location, String imageUrl, String reporterEmail) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.category = category;
        this.location = location;
        this.imageUrl = imageUrl;
        this.reporterEmail = reporterEmail;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public IncidentCategory getCategory() { return category; }
    public void setCategory(IncidentCategory category) { this.category = category; }

    public IncidentStatus getStatus() { return status; }
    public void setStatus(IncidentStatus status) { this.status = status; }

    public SeverityLevel getSeverity() { return severity; }
    public void setSeverity(SeverityLevel severity) { this.severity = severity; }

    public Double getRiskScore() { return riskScore; }
    public void setRiskScore(Double riskScore) { this.riskScore = riskScore; }

    public Integer getPriorityScore() { return priorityScore; }
    public void setPriorityScore(Integer priorityScore) { this.priorityScore = priorityScore; }

    public Double getConfidence() { return confidence; }
    public void setConfidence(Double confidence) { this.confidence = confidence; }

    public Integer getSlaHours() { return slaHours; }
    public void setSlaHours(Integer slaHours) { this.slaHours = slaHours; }

    public String getRecommendedAction() { return recommendedAction; }
    public void setRecommendedAction(String recommendedAction) { this.recommendedAction = recommendedAction; }

    public String getAiProcessingStatus() { return aiProcessingStatus; }
    public void setAiProcessingStatus(String aiProcessingStatus) { this.aiProcessingStatus = aiProcessingStatus; }

    public String getAiAssessment() { return aiAssessment; }
    public void setAiAssessment(String aiAssessment) { this.aiAssessment = aiAssessment; }

    public String getAiExplanation() { return aiExplanation; }
    public void setAiExplanation(String aiExplanation) { this.aiExplanation = aiExplanation; }

    public String getAiModelId() { return aiModelId; }
    public void setAiModelId(String aiModelId) { this.aiModelId = aiModelId; }

    public String getAiModelName() { return aiModelName; }
    public void setAiModelName(String aiModelName) { this.aiModelName = aiModelName; }

    public String getAnnotatedImageUrl() { return annotatedImageUrl; }
    public void setAnnotatedImageUrl(String annotatedImageUrl) { this.annotatedImageUrl = annotatedImageUrl; }

    public String getDetectionsJson() { return detectionsJson; }
    public void setDetectionsJson(String detectionsJson) { this.detectionsJson = detectionsJson; }

    public String getImageQualityJson() { return imageQualityJson; }
    public void setImageQualityJson(String imageQualityJson) { this.imageQualityJson = imageQualityJson; }

    public String getShapFactorsJson() { return shapFactorsJson; }
    public void setShapFactorsJson(String shapFactorsJson) { this.shapFactorsJson = shapFactorsJson; }

    public Double getInferenceTimeMs() { return inferenceTimeMs; }
    public void setInferenceTimeMs(Double inferenceTimeMs) { this.inferenceTimeMs = inferenceTimeMs; }

    public Location getLocation() { return location; }
    public void setLocation(Location location) { this.location = location; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public String getReporterEmail() { return reporterEmail; }
    public void setReporterEmail(String reporterEmail) { this.reporterEmail = reporterEmail; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
