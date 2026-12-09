package com.civicsense.task.controller;

import com.civicsense.task.model.MaintenanceTask;
import com.civicsense.task.model.TaskStatus;
import com.civicsense.task.service.TaskService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/tasks")
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    @GetMapping
    public ResponseEntity<List<MaintenanceTask>> getTasks(
            @RequestParam(required = false) String workerEmail
    ) {
        return ResponseEntity.ok(taskService.getTasksForWorker(workerEmail));
    }

    @GetMapping("/verification-queue")
    public ResponseEntity<List<MaintenanceTask>> getVerificationQueue() {
        return ResponseEntity.ok(taskService.getVerificationQueue());
    }

    @GetMapping("/{id}")
    public ResponseEntity<MaintenanceTask> getTaskById(@PathVariable String id) {
        return taskService.getTaskById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> createTask(@RequestBody Map<String, Object> body) {
        try {
            String incidentId = (String) body.get("incidentId");
            String title = (String) body.get("title");
            String priority = (String) body.getOrDefault("priority", "HIGH");
            String workerEmail = (String) body.get("workerEmail");
            String workerName = (String) body.get("workerName");
            String instructions = (String) body.get("instructions");
            String deadlineStr = (String) body.get("deadline");
            String actor = (String) body.getOrDefault("actor", "Municipal Admin");

            Instant deadline = null;
            if (deadlineStr != null) {
                try {
                    deadline = Instant.parse(deadlineStr);
                } catch (Exception ignored) {}
            }

            MaintenanceTask task = taskService.createTask(
                    incidentId, title, priority, workerEmail, workerName, instructions, deadline, actor
            );
            return ResponseEntity.status(HttpStatus.CREATED).body(task);
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error", e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<MaintenanceTask> updateStatus(
            @PathVariable String id,
            @RequestParam TaskStatus status,
            @RequestParam(required = false) String actor,
            @RequestParam(required = false) String note
    ) {
        return ResponseEntity.ok(taskService.updateStatus(id, status, actor, note));
    }

    @PostMapping("/{id}/evidence")
    public ResponseEntity<MaintenanceTask> submitEvidence(
            @PathVariable String id,
            @RequestBody Map<String, String> body
    ) {
        String photoUrl = body.get("photoUrl");
        String notes = body.get("notes");
        String actor = body.get("actor");
        return ResponseEntity.ok(taskService.submitEvidence(id, photoUrl, notes, actor));
    }

    @PostMapping("/{id}/verify")
    public ResponseEntity<MaintenanceTask> verifyTask(
            @PathVariable String id,
            @RequestBody Map<String, Object> body
    ) {
        String verifier = (String) body.getOrDefault("verifier", "Municipal Admin");
        String notes = (String) body.get("notes");
        boolean approved = Boolean.TRUE.equals(body.get("approved"));
        String reworkReason = (String) body.get("reworkReason");

        return ResponseEntity.ok(taskService.verifyTask(id, verifier, notes, approved, reworkReason));
    }

    @PostMapping("/{id}/reassign")
    public ResponseEntity<MaintenanceTask> reassignTask(
            @PathVariable String id,
            @RequestBody Map<String, String> body
    ) {
        String newWorkerEmail = body.get("newWorkerEmail");
        String newWorkerName = body.get("newWorkerName");
        String reason = body.get("reason");
        String actor = body.getOrDefault("actor", "Municipal Admin");

        return ResponseEntity.ok(taskService.reassignTask(id, newWorkerEmail, newWorkerName, reason, actor));
    }
}
