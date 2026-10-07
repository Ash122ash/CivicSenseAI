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
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
