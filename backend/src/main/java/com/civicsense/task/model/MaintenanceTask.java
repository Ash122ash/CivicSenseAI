package com.civicsense.task.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "maintenance_tasks")
public class MaintenanceTask {

    @Id
    @Column(length = 64)
    private String id;

    @Column(nullable = false, length = 64)
    private String incidentId;

    @Column(nullable = false)
    private String title;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TaskStatus status = TaskStatus.ASSIGNED;

    @Column(length = 32)
    private String priority = "MEDIUM";

    private String assignedWorkerName;

    private String assignedWorkerEmail;

    @Column(columnDefinition = "TEXT")
    private String instructions;

    private Instant deadline;

    @Column(columnDefinition = "TEXT")
    private String evidencePhotoUrl;

    @Column(columnDefinition = "TEXT")
    private String evidenceNotes;

    @Column(columnDefinition = "TEXT")
    private String evidenceQualityJson;

    private String verifiedBy;

    private Instant verifiedAt;

    @Column(columnDefinition = "TEXT")
    private String verificationNotes;

    @Column(columnDefinition = "TEXT")
    private String reworkReason;

    @Column(columnDefinition = "TEXT")
    private String statusHistoryJson;

    private Instant createdAt = Instant.now();

    private Instant resolvedAt;

    public MaintenanceTask() {}

    public MaintenanceTask(String id, String incidentId, String title, String priority,
                           String assignedWorkerName, String assignedWorkerEmail,
                           String instructions, Instant deadline) {
        this.id = id;
        this.incidentId = incidentId;
        this.title = title;
        this.priority = priority;
        this.assignedWorkerName = assignedWorkerName;
        this.assignedWorkerEmail = assignedWorkerEmail;
        this.instructions = instructions;
        this.deadline = deadline;
        this.status = TaskStatus.ASSIGNED;
        this.createdAt = Instant.now();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getIncidentId() { return incidentId; }
    public void setIncidentId(String incidentId) { this.incidentId = incidentId; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public TaskStatus getStatus() { return status; }
    public void setStatus(TaskStatus status) { this.status = status; }

    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }

    public String getAssignedWorkerName() { return assignedWorkerName; }
    public void setAssignedWorkerName(String assignedWorkerName) { this.assignedWorkerName = assignedWorkerName; }

    public String getAssignedWorkerEmail() { return assignedWorkerEmail; }
    public void setAssignedWorkerEmail(String assignedWorkerEmail) { this.assignedWorkerEmail = assignedWorkerEmail; }

    public String getInstructions() { return instructions; }
    public void setInstructions(String instructions) { this.instructions = instructions; }

    public Instant getDeadline() { return deadline; }
    public void setDeadline(Instant deadline) { this.deadline = deadline; }

    public String getEvidencePhotoUrl() { return evidencePhotoUrl; }
    public void setEvidencePhotoUrl(String evidencePhotoUrl) { this.evidencePhotoUrl = evidencePhotoUrl; }

    public String getEvidenceNotes() { return evidenceNotes; }
    public void setEvidenceNotes(String evidenceNotes) { this.evidenceNotes = evidenceNotes; }

    public String getEvidenceQualityJson() { return evidenceQualityJson; }
    public void setEvidenceQualityJson(String evidenceQualityJson) { this.evidenceQualityJson = evidenceQualityJson; }

    public String getVerifiedBy() { return verifiedBy; }
    public void setVerifiedBy(String verifiedBy) { this.verifiedBy = verifiedBy; }

    public Instant getVerifiedAt() { return verifiedAt; }
    public void setVerifiedAt(Instant verifiedAt) { this.verifiedAt = verifiedAt; }

    public String getVerificationNotes() { return verificationNotes; }
    public void setVerificationNotes(String verificationNotes) { this.verificationNotes = verificationNotes; }

    public String getReworkReason() { return reworkReason; }
    public void setReworkReason(String reworkReason) { this.reworkReason = reworkReason; }

    public String getStatusHistoryJson() { return statusHistoryJson; }
    public void setStatusHistoryJson(String statusHistoryJson) { this.statusHistoryJson = statusHistoryJson; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public Instant getResolvedAt() { return resolvedAt; }
    public void setResolvedAt(Instant resolvedAt) { this.resolvedAt = resolvedAt; }
}
