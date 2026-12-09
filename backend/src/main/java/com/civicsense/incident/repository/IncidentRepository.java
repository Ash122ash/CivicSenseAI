package com.civicsense.incident.repository;

import com.civicsense.incident.model.Incident;
import com.civicsense.incident.model.IncidentCategory;
import com.civicsense.incident.model.IncidentStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface IncidentRepository extends JpaRepository<Incident, String> {

    Page<Incident> findByStatus(IncidentStatus status, Pageable pageable);
    Page<Incident> findByCategory(IncidentCategory category, Pageable pageable);
    List<Incident> findByReporterEmail(String reporterEmail);
    Page<Incident> findByReporterEmail(String reporterEmail, Pageable pageable);

    @Query("SELECT COUNT(i) FROM Incident i WHERE i.status != com.civicsense.incident.model.IncidentStatus.RESOLVED")
    long countPending();

    @Query("SELECT COUNT(i) FROM Incident i WHERE i.severity = com.civicsense.incident.model.SeverityLevel.CRITICAL")
    long countCritical();
}
