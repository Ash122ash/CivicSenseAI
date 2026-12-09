package com.civicsense.task.service;

import com.civicsense.incident.model.Incident;
import com.civicsense.incident.model.IncidentStatus;
import com.civicsense.incident.repository.IncidentRepository;
import com.civicsense.task.model.MaintenanceTask;
import com.civicsense.task.model.TaskStatus;
import com.civicsense.task.repository.TaskRepository;
import com.civicsense.user.model.User;
import com.civicsense.user.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
public class TaskService {

    private final TaskRepository taskRepository;
    private final IncidentRepository incidentRepository;
    private final UserRepository userRepository;
    private final com.civicsense.incident.service.AsyncAiVerificationService aiVerificationService;
    private final Random random = new Random();

    public TaskService(TaskRepository taskRepository,
                       IncidentRepository incidentRepository,
                       UserRepository userRepository,
                       com.civicsense.incident.service.AsyncAiVerificationService aiVerificationService) {
        this.taskRepository = taskRepository;
        this.incidentRepository = incidentRepository;
        this.userRepository = userRepository;
        this.aiVerificationService = aiVerificationService;
    }

    public List<MaintenanceTask> getAllTasks() {
        return taskRepository.findAll();
    }

    public Optional<MaintenanceTask> getTaskById(String id) {
        return taskRepository.findById(id);
    }

    public List<MaintenanceTask> getTasksForWorker(String email) {
        if (email == null || email.isBlank()) {
            return taskRepository.findAll();
        }
        return taskRepository.findByAssignedWorkerEmail(email.trim());
    }

    public List<MaintenanceTask> getVerificationQueue() {
        return taskRepository.findByStatus(TaskStatus.REVIEW_REQUESTED);
    }

    @Transactional
    public MaintenanceTask createTask(String incidentId, String title, String priority,
                                      String workerEmail, String workerName,
                                      String instructions, Instant deadline, String actor) {
        // 1. Verify incident exists
        Optional<Incident> incOpt = incidentRepository.findById(incidentId);
        if (incOpt.isEmpty()) {
            throw new IllegalArgumentException("Incident " + incidentId + " not found.");
        }
        Incident incident = incOpt.get();

        // 2. Prevent conflicting double assignments
        Optional<MaintenanceTask> existingActiveTask = taskRepository
                .findByIncidentIdAndStatusNot(incidentId, TaskStatus.COMPLETED);
        if (existingActiveTask.isPresent()) {
            throw new IllegalStateException("Incident " + incidentId + " already has an active assignment: "
                    + existingActiveTask.get().getId());
        }

        // 3. Verify worker active and capacity
        List<TaskStatus> activeStatuses = List.of(TaskStatus.ASSIGNED, TaskStatus.IN_PROGRESS, TaskStatus.REWORK_REQUIRED);
        long currentWorkload = taskRepository.countByAssignedWorkerEmailAndStatusIn(workerEmail, activeStatuses);
        if (currentWorkload >= 3) {
            throw new IllegalStateException("Worker " + workerName + " has reached maximum active capacity (3 active tasks).");
        }

        String taskId = String.format("TASK-2026-%04d", random.nextInt(9000) + 1000);
        if (deadline == null) {
            deadline = Instant.now().plus(48, ChronoUnit.HOURS);
        }

        MaintenanceTask task = new MaintenanceTask(
                taskId, incidentId, title,
                priority != null ? priority : "HIGH",
                workerName, workerEmail,
                instructions, deadline
        );

        String initialEvent = String.format("[{\"status\":\"ASSIGNED\",\"timestamp\":\"%s\",\"actor\":\"%s\",\"note\":\"Dispatched to %s\"}]",
                Instant.now().toString(), actor != null ? actor : "Municipal Admin", workerName);
        task.setStatusHistoryJson(initialEvent);

        taskRepository.save(task);

        // Update incident status to ASSIGNED
        incident.setStatus(IncidentStatus.ASSIGNED);
        incident.setUpdatedAt(Instant.now());
        incidentRepository.save(incident);

        // Update worker active tasks count
        userRepository.findByEmail(workerEmail).ifPresent(u -> {
            u.setActiveTasksCount((int) (currentWorkload + 1));
            userRepository.save(u);
        });

        return task;
    }

    @Transactional
    public MaintenanceTask updateStatus(String taskId, TaskStatus newStatus, String actor, String note) {
        MaintenanceTask task = taskRepository.findById(taskId)
                .orElseThrow(() -> new IllegalArgumentException("Task " + taskId + " not found"));

        task.setStatus(newStatus);
        appendStatusHistory(task, newStatus.name(), actor != null ? actor : "Field Worker", note);

        // Synchronize incident status
        incidentRepository.findById(task.getIncidentId()).ifPresent(incident -> {
            if (newStatus == TaskStatus.IN_PROGRESS) {
                incident.setStatus(IncidentStatus.IN_PROGRESS);
            } else if (newStatus == TaskStatus.REVIEW_REQUESTED) {
                incident.setStatus(IncidentStatus.SUBMITTED_FOR_VERIFICATION);
            } else if (newStatus == TaskStatus.REWORK_REQUIRED) {
                incident.setStatus(IncidentStatus.REWORK_REQUIRED);
            } else if (newStatus == TaskStatus.COMPLETED) {
                incident.setStatus(IncidentStatus.RESOLVED);
            }
            incident.setUpdatedAt(Instant.now());
            incidentRepository.save(incident);
        });

        return taskRepository.save(task);
    }

    @Transactional
    public MaintenanceTask submitEvidence(String taskId, String photoUrl, String notes, String actor) {
        MaintenanceTask task = taskRepository.findById(taskId)
                .orElseThrow(() -> new IllegalArgumentException("Task " + taskId + " not found"));

        task.setStatus(TaskStatus.REVIEW_REQUESTED);
        task.setEvidencePhotoUrl(photoUrl);
        task.setEvidenceNotes(notes);
        if (photoUrl != null && !photoUrl.isBlank()) {
            String qualityJson = aiVerificationService.checkImageQualityJson(photoUrl);
            if (qualityJson != null) {
                task.setEvidenceQualityJson(qualityJson);
            }
        }
        appendStatusHistory(task, "REVIEW_REQUESTED", actor != null ? actor : task.getAssignedWorkerName(),
                "Repairs completed. Photographic evidence submitted for verification.");

        incidentRepository.findById(task.getIncidentId()).ifPresent(incident -> {
            incident.setStatus(IncidentStatus.SUBMITTED_FOR_VERIFICATION);
            incident.setUpdatedAt(Instant.now());
            incidentRepository.save(incident);
        });

        return taskRepository.save(task);
    }

    @Transactional
    public MaintenanceTask verifyTask(String taskId, String verifier, String notes, boolean approved, String reworkReason) {
        MaintenanceTask task = taskRepository.findById(taskId)
                .orElseThrow(() -> new IllegalArgumentException("Task " + taskId + " not found"));

        if (approved) {
            task.setStatus(TaskStatus.COMPLETED);
            task.setVerifiedBy(verifier != null ? verifier : "Municipal Admin");
            task.setVerifiedAt(Instant.now());
            task.setVerificationNotes(notes);
            task.setResolvedAt(Instant.now());
            appendStatusHistory(task, "COMPLETED", verifier, "Audit verification approved: " + (notes != null ? notes : "Meets standards."));

            incidentRepository.findById(task.getIncidentId()).ifPresent(incident -> {
                incident.setStatus(IncidentStatus.RESOLVED);
                incident.setUpdatedAt(Instant.now());
                incidentRepository.save(incident);
            });

            // Decrement worker active tasks
            if (task.getAssignedWorkerEmail() != null) {
                userRepository.findByEmail(task.getAssignedWorkerEmail()).ifPresent(u -> {
                    int c = u.getActiveTasksCount() != null ? u.getActiveTasksCount() : 1;
                    u.setActiveTasksCount(Math.max(0, c - 1));
                    userRepository.save(u);
                });
            }
        } else {
            task.setStatus(TaskStatus.REWORK_REQUIRED);
            task.setReworkReason(reworkReason != null ? reworkReason : "Quality standards not met. Re-inspection required.");
            appendStatusHistory(task, "REWORK_REQUIRED", verifier, "Rework requested: " + task.getReworkReason());

            incidentRepository.findById(task.getIncidentId()).ifPresent(incident -> {
                incident.setStatus(IncidentStatus.REWORK_REQUIRED);
                incident.setUpdatedAt(Instant.now());
                incidentRepository.save(incident);
            });
        }

        return taskRepository.save(task);
    }

    @Transactional
    public MaintenanceTask reassignTask(String taskId, String newWorkerEmail, String newWorkerName, String reason, String actor) {
        MaintenanceTask task = taskRepository.findById(taskId)
                .orElseThrow(() -> new IllegalArgumentException("Task " + taskId + " not found"));

        String oldWorkerEmail = task.getAssignedWorkerEmail();
        task.setAssignedWorkerEmail(newWorkerEmail);
        task.setAssignedWorkerName(newWorkerName);
        task.setStatus(TaskStatus.ASSIGNED);

        appendStatusHistory(task, "ASSIGNED", actor != null ? actor : "Municipal Admin",
                "Reassigned to " + newWorkerName + ". Reason: " + (reason != null ? reason : "Operational realignment"));

        // Adjust counts
        if (oldWorkerEmail != null) {
            userRepository.findByEmail(oldWorkerEmail).ifPresent(u -> {
                int c = u.getActiveTasksCount() != null ? u.getActiveTasksCount() : 1;
                u.setActiveTasksCount(Math.max(0, c - 1));
                userRepository.save(u);
            });
        }
        if (newWorkerEmail != null) {
            userRepository.findByEmail(newWorkerEmail).ifPresent(u -> {
                int c = u.getActiveTasksCount() != null ? u.getActiveTasksCount() : 0;
                u.setActiveTasksCount(c + 1);
                userRepository.save(u);
            });
        }

        return taskRepository.save(task);
    }

    private void appendStatusHistory(MaintenanceTask task, String status, String actor, String note) {
        String event = String.format("{\"status\":\"%s\",\"timestamp\":\"%s\",\"actor\":\"%s\",\"note\":\"%s\"}",
                status, Instant.now().toString(),
                actor != null ? actor.replace("\"", "\\\"") : "System",
                note != null ? note.replace("\"", "\\\"") : "");
        String current = task.getStatusHistoryJson();
        if (current == null || current.isBlank() || !current.startsWith("[")) {
            task.setStatusHistoryJson("[" + event + "]");
        } else {
            String updated = current.substring(0, current.length() - 1) + "," + event + "]";
            task.setStatusHistoryJson(updated);
        }
    }
}
