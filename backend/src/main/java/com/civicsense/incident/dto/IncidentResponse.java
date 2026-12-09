package com.civicsense.incident.dto;

import com.civicsense.incident.model.*;
import java.time.Instant;

public class IncidentResponse {

    private String id;
    private String title;
    private String description;
    private IncidentCategory category;
    private IncidentStatus status;
    private SeverityLevel severity;
    private Double riskScore;
    private Integer priorityScore;
    private Location location;
    private String imageUrl;
    private String reporterEmail;
    private Double confidence;
    private Integer slaHours;
    private String recommendedAction;

    // AI Verification Audit Fields
    private String aiProcessingStatus;
    private String aiAssessment;
    private String aiExplanation;
    private String aiModelId;
    private String aiModelName;
    private String annotatedImageUrl;
    private String detectionsJson;
    private String imageQualityJson;
    private String shapFactorsJson;
    private Double inferenceTimeMs;

    private Instant createdAt;
    private Instant updatedAt;

    public IncidentResponse() {}

    public IncidentResponse(Incident incident) {
        this.id = incident.getId();
        this.title = incident.getTitle();
        this.description = incident.getDescription();
        this.category = incident.getCategory();
        this.status = incident.getStatus();
        this.severity = incident.getSeverity();
        this.riskScore = incident.getRiskScore();
        this.priorityScore = incident.getPriorityScore();
        this.location = incident.getLocation();
        this.imageUrl = incident.getImageUrl();
        this.reporterEmail = incident.getReporterEmail();
        this.confidence = incident.getConfidence();
        this.slaHours = incident.getSlaHours();
        this.recommendedAction = incident.getRecommendedAction();
        this.aiProcessingStatus = incident.getAiProcessingStatus();
        this.aiAssessment = incident.getAiAssessment();
        this.aiExplanation = incident.getAiExplanation();
        this.aiModelId = incident.getAiModelId();
        this.aiModelName = incident.getAiModelName();
        this.annotatedImageUrl = incident.getAnnotatedImageUrl();
        this.detectionsJson = incident.getDetectionsJson();
        this.imageQualityJson = incident.getImageQualityJson();
        this.shapFactorsJson = incident.getShapFactorsJson();
        this.inferenceTimeMs = incident.getInferenceTimeMs();
        this.createdAt = incident.getCreatedAt();
        this.updatedAt = incident.getUpdatedAt();
    }

    public String getId() { return id; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public IncidentCategory getCategory() { return category; }
    public IncidentStatus getStatus() { return status; }
    public SeverityLevel getSeverity() { return severity; }
    public Double getRiskScore() { return riskScore; }
    public Integer getPriorityScore() { return priorityScore; }
    public Location getLocation() { return location; }
    public String getImageUrl() { return imageUrl; }
    public String getReporterEmail() { return reporterEmail; }
    public Double getConfidence() { return confidence; }
    public Integer getSlaHours() { return slaHours; }
    public String getRecommendedAction() { return recommendedAction; }
    public String getAiProcessingStatus() { return aiProcessingStatus; }
    public String getAiAssessment() { return aiAssessment; }
    public String getAiExplanation() { return aiExplanation; }
    public String getAiModelId() { return aiModelId; }
    public String getAiModelName() { return aiModelName; }
    public String getAnnotatedImageUrl() { return annotatedImageUrl; }
    public String getDetectionsJson() { return detectionsJson; }
    public String getImageQualityJson() { return imageQualityJson; }
    public String getShapFactorsJson() { return shapFactorsJson; }
    public Double getInferenceTimeMs() { return inferenceTimeMs; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
