package com.civicsense.task.repository;

import com.civicsense.task.model.MaintenanceTask;
import com.civicsense.task.model.TaskStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TaskRepository extends JpaRepository<MaintenanceTask, String> {
    List<MaintenanceTask> findByAssignedWorkerEmail(String email);
    List<MaintenanceTask> findByStatus(TaskStatus status);
    Optional<MaintenanceTask> findByIncidentIdAndStatusNot(String incidentId, TaskStatus status);
    long countByAssignedWorkerEmailAndStatusIn(String email, List<TaskStatus> statuses);
}
