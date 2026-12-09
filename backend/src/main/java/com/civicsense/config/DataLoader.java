package com.civicsense.config;

import com.civicsense.incident.model.*;
import com.civicsense.incident.repository.IncidentRepository;
import com.civicsense.user.model.Role;
import com.civicsense.user.model.User;
import com.civicsense.user.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DataLoader implements CommandLineRunner {

    private final UserRepository userRepository;
    private final IncidentRepository incidentRepository;
    private final com.civicsense.task.repository.TaskRepository taskRepository;
    private final PasswordEncoder passwordEncoder;

    public DataLoader(UserRepository userRepository,
                      IncidentRepository incidentRepository,
                      com.civicsense.task.repository.TaskRepository taskRepository,
                      PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.incidentRepository = incidentRepository;
        this.taskRepository = taskRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        // Seed default users if none exist
        if (userRepository.count() == 0) {
            String encodedPass = passwordEncoder.encode("Password123!");

            User admin = new User("admin@civicsense.gov", encodedPass, "Dr. Sarah Jenkins", Role.MUNICIPAL_ADMIN, "WARD-01");
            admin.setDepartment("Urban Infrastructure & Public Works");
            
            User admin2 = new User("commissioner.patel@civicsense.gov", encodedPass, "A. Patel (Zonal Officer)", Role.MUNICIPAL_ADMIN, "WARD-12");
            admin2.setDepartment("Zonal Municipal Directorate");

            User worker1 = new User("worker.rahul@civicsense.gov", encodedPass, "Rahul Kumar (Crew Alpha)", Role.FIELD_WORKER, "WARD-12");
            worker1.setDepartment("Road Maintenance & Asphalt Rapid Dispatch");
            worker1.setActiveTasksCount(1);

            User worker2 = new User("worker.priya@civicsense.gov", encodedPass, "Priya Sharma (Crew Beta)", Role.FIELD_WORKER, "WARD-04");
            worker2.setDepartment("Electrical & Street Lighting Repairs");
            worker2.setActiveTasksCount(1);

            User worker3 = new User("worker.suresh@civicsense.gov", encodedPass, "Suresh Menon (Crew Gamma)", Role.FIELD_WORKER, "WARD-04");
            worker3.setDepartment("Drainage & Stormwater Culvert Services");
            worker3.setActiveTasksCount(0);

            User citizen = new User("citizen@example.com", encodedPass, "Alex Mercer", Role.CITIZEN, "WARD-12");
            citizen.setDepartment("Resident Citizen");

            User citizen2 = new User("citizen.ananya@example.com", encodedPass, "Ananya Sen", Role.CITIZEN, "WARD-04");
            citizen2.setDepartment("Resident Citizen");

            userRepository.saveAll(List.of(admin, admin2, worker1, worker2, worker3, citizen, citizen2));
        }

        // Ensure 2nd citizen exists even if DB was already seeded
        if (userRepository.findByEmail("citizen.ananya@example.com").isEmpty()) {
            String encodedPass = passwordEncoder.encode("Password123!");
            User citizen2 = new User("citizen.ananya@example.com", encodedPass, "Ananya Sen", Role.CITIZEN, "WARD-04");
            citizen2.setDepartment("Resident Citizen");
            userRepository.save(citizen2);
        }

        // Seed initial incidents
        if (incidentRepository.count() == 0) {
            Incident inc1 = new Incident(
                    "CS-2026-00182",
                    "Deep Cavity on Arterial Lane near Public School",
                    "Hazardous crater on right transit lane causing severe vehicle deceleration.",
                    IncidentCategory.POTHOLE,
                    new Location(12.9716, 77.5946, "4th Cross, MG Road", "Opposite Metro Station", "WARD-12"),
                    "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800",
                    "citizen@example.com"
            );
            inc1.setStatus(IncidentStatus.VERIFIED);
            inc1.setSeverity(SeverityLevel.CRITICAL);
            inc1.setRiskScore(91.0);
            inc1.setPriorityScore(94);
            inc1.setConfidence(0.94);
            inc1.setAiProcessingStatus("COMPLETED");
            inc1.setAiAssessment("EVIDENCE_FOUND");
            inc1.setAiModelId("pothole_peterhdd_yolov8s");
            inc1.setAiModelName("YOLOv8s High-Precision Road Cavity Detector");
            inc1.setAiExplanation("1 pothole-like road cavity detected with peak confidence of 94%.");

            Incident inc2 = new Incident(
                    "CS-2026-00183",
                    "Severe Monsoon Waterlogging Blocking Underpass",
                    "Stormwater runoff collected up to 45cm. Impassable for light vehicles.",
                    IncidentCategory.WATERLOGGING,
                    new Location(12.9782, 77.6012, "Cubbon Underpass, Outer Ring", "Near Cubbon Park Gate", "WARD-01"),
                    "https://images.unsplash.com/photo-1547683905-f686c993aae5?w=800",
                    "citizen@example.com"
            );
            inc2.setStatus(IncidentStatus.ASSIGNED);
            inc2.setSeverity(SeverityLevel.HIGH);
            inc2.setRiskScore(84.0);
            inc2.setPriorityScore(88);
            inc2.setAiProcessingStatus("NEEDS_REVIEW");
            inc2.setAiAssessment("INCONCLUSIVE");
            inc2.setAiModelId("quality_triage_only");
            inc2.setAiModelName("CivicSense Image Quality & Triage Guard");
            inc2.setAiExplanation("Waterlogging verified via manual triage; dispatched to drainage crew.");

            Incident inc3 = new Incident(
                    "CS-2026-00184",
                    "Municipal Bin Overflowing onto Pedestrian Path",
                    "Accumulation of solid waste spilling across sidewalk and drainage channel.",
                    IncidentCategory.OVERFLOWING_BIN,
                    new Location(12.9654, 77.5910, "12th Main, Indiranagar Sector", "Beside Community Hall", "WARD-04"),
                    "https://images.unsplash.com/photo-1605600659908-0ef719419d41?w=800",
                    "citizen@example.com"
            );
            inc3.setStatus(IncidentStatus.REPORTED);
            inc3.setSeverity(SeverityLevel.MEDIUM);
            inc3.setRiskScore(62.0);
            inc3.setPriorityScore(65);
            inc3.setConfidence(0.81);
            inc3.setAiProcessingStatus("COMPLETED");
            inc3.setAiAssessment("EVIDENCE_FOUND");
            inc3.setAiModelId("waste_siyad23_yolo11n");
            inc3.setAiModelName("YOLO11n Real-Time Waste & Litter Classifier");
            inc3.setAiExplanation("Multiple waste items detected around municipal bin.");

            Incident inc4 = new Incident(
                    "CS-2026-00185",
                    "Damaged Streetlight Pole with Exposed Wiring",
                    "Streetlight fixture bent after vehicle contact; electrical junction exposed.",
                    IncidentCategory.BROKEN_STREETLIGHT,
                    new Location(12.9830, 77.5850, "Crescent Road, High Grounds", "Pillar #42", "WARD-02"),
                    "https://images.unsplash.com/photo-1517457373958-b7bdd4587205?w=800",
                    "citizen@example.com"
            );
            inc4.setStatus(IncidentStatus.IN_PROGRESS);
            inc4.setSeverity(SeverityLevel.HIGH);
            inc4.setRiskScore(78.0);
            inc4.setPriorityScore(81);
            inc4.setAiProcessingStatus("NEEDS_REVIEW");
            inc4.setAiAssessment("INCONCLUSIVE");
            inc4.setAiModelId("powerline_benel_mtyolo");
            inc4.setAiModelName("Multi-Task CNN Conductor Anomaly Guard");
            inc4.setAiExplanation("Street-level electrical pole routed for crew inspection under UAV domain guard.");

            Incident inc5 = new Incident(
                    "CS-2026-00186",
                    "Longitudinal Surface Cracking across Asphalt",
                    "Alligator cracking pattern indicating base course failure under load.",
                    IncidentCategory.ROAD_CRACK,
                    new Location(12.9600, 77.6100, "Ring Road Flyover Junction", "Near Tech Park Entry", "WARD-12"),
                    "https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?w=800",
                    "citizen@example.com"
            );
            inc5.setStatus(IncidentStatus.RESOLVED);
            inc5.setSeverity(SeverityLevel.LOW);
            inc5.setRiskScore(42.0);
            inc5.setPriorityScore(45);
            inc5.setConfidence(0.76);
            inc5.setAiProcessingStatus("COMPLETED");
            inc5.setAiAssessment("EVIDENCE_FOUND");
            inc5.setAiModelId("indian_road_hazard_yolo11n");
            inc5.setAiModelName("YOLO11n Indian Road Surface Anomaly Detector");
            inc5.setAiExplanation("Longitudinal and alligator cracking verified and resolved.");

            incidentRepository.saveAll(List.of(inc1, inc2, inc3, inc4, inc5));
        }

        // Seed initial tasks
        if (taskRepository.count() == 0) {
            com.civicsense.task.model.MaintenanceTask t1 = new com.civicsense.task.model.MaintenanceTask(
                    "TASK-2026-4820", "CS-2026-00182", "Emergency Pothole Patching - Arterial Lane", "CRITICAL",
                    "Rahul Kumar (Crew Alpha)", "worker.rahul@civicsense.gov",
                    "Compact base layer with gravel aggregate, apply cold-mix asphalt, and compact with mechanical tamper. Place high-visibility cones until curing.",
                    java.time.Instant.now().plus(24, java.time.temporal.ChronoUnit.HOURS)
            );
            t1.setStatus(com.civicsense.task.model.TaskStatus.REVIEW_REQUESTED);
            t1.setEvidencePhotoUrl("https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?w=800");
            t1.setEvidenceNotes("Pothole excavated to solid base, backfilled with hot polymer-modified bituminous mix, compacted to grade level (0mm deviation). Safety cones removed after cure.");
            t1.setStatusHistoryJson("[{\"status\":\"ASSIGNED\",\"timestamp\":\"2026-10-07T14:40:00Z\",\"actor\":\"Dr. Sarah Jenkins\",\"note\":\"Dispatched to Crew Alpha under 24hr Critical SLA.\"},{\"status\":\"IN_PROGRESS\",\"timestamp\":\"2026-10-07T16:10:00Z\",\"actor\":\"Rahul Kumar (Crew Alpha)\",\"note\":\"Crew arrived on-site with compaction equipment.\"},{\"status\":\"REVIEW_REQUESTED\",\"timestamp\":\"2026-10-08T11:20:00Z\",\"actor\":\"Rahul Kumar (Crew Alpha)\",\"note\":\"Repairs completed. Uploaded completion photo and diagnostic checklist.\"}]");

            com.civicsense.task.model.MaintenanceTask t2 = new com.civicsense.task.model.MaintenanceTask(
                    "TASK-2026-4821", "CS-2026-00183", "High-Volume Drainage Sump Clearing & Dewatering", "HIGH",
                    "Rahul Kumar (Crew Alpha)", "worker.rahul@civicsense.gov",
                    "Deploy dewatering mobile pump (capacity > 5000 L/min) and clear culvert grate from leaves and plastic debris.",
                    java.time.Instant.now().plus(36, java.time.temporal.ChronoUnit.HOURS)
            );
            t2.setStatus(com.civicsense.task.model.TaskStatus.IN_PROGRESS);
            t2.setStatusHistoryJson("[{\"status\":\"ASSIGNED\",\"timestamp\":\"2026-10-07T13:00:00Z\",\"actor\":\"Dr. Sarah Jenkins\"},{\"status\":\"IN_PROGRESS\",\"timestamp\":\"2026-10-07T14:30:00Z\",\"actor\":\"Rahul Kumar (Crew Alpha)\",\"note\":\"Pump operating at 4200 L/min.\"}]");

            com.civicsense.task.model.MaintenanceTask t3 = new com.civicsense.task.model.MaintenanceTask(
                    "TASK-2026-4822", "CS-2026-00185", "Streetlight Pole Straightening & Electrical Insulation", "HIGH",
                    "Priya Sharma (Crew Beta)", "worker.priya@civicsense.gov",
                    "Isolate breaker at transformer panel, replace damaged junction box, and check grounding resistance.",
                    java.time.Instant.now().plus(48, java.time.temporal.ChronoUnit.HOURS)
            );
            t3.setStatus(com.civicsense.task.model.TaskStatus.IN_PROGRESS);
            t3.setStatusHistoryJson("[{\"status\":\"ASSIGNED\",\"timestamp\":\"2026-10-07T08:30:00Z\",\"actor\":\"Dr. Sarah Jenkins\"},{\"status\":\"IN_PROGRESS\",\"timestamp\":\"2026-10-07T09:45:00Z\",\"actor\":\"Priya Sharma (Crew Beta)\"}]");

            com.civicsense.task.model.MaintenanceTask t4 = new com.civicsense.task.model.MaintenanceTask(
                    "TASK-2026-4819", "CS-2026-00186", "Bituminous Sealant Application for Longitudinal Cracks", "LOW",
                    "Priya Sharma (Crew Beta)", "worker.priya@civicsense.gov",
                    "Clean cracks with compressed air and inject elastomeric hot-pour sealant.",
                    java.time.Instant.now().minus(24, java.time.temporal.ChronoUnit.HOURS)
            );
            t4.setStatus(com.civicsense.task.model.TaskStatus.COMPLETED);
            t4.setResolvedAt(java.time.Instant.now().minus(12, java.time.temporal.ChronoUnit.HOURS));
            t4.setEvidencePhotoUrl("https://images.unsplash.com/photo-1578328819058-b69f3a3b0f6b?w=800");
            t4.setEvidenceNotes("Crack sealing completed successfully along 30m stretch.");
            t4.setVerifiedBy("Dr. Sarah Jenkins");
            t4.setVerifiedAt(java.time.Instant.now().minus(10, java.time.temporal.ChronoUnit.HOURS));
            t4.setVerificationNotes("Audit verified: seal is tight with no bubbling.");
            t4.setStatusHistoryJson("[{\"status\":\"ASSIGNED\",\"timestamp\":\"2026-10-05T10:00:00Z\",\"actor\":\"Dr. Sarah Jenkins\"},{\"status\":\"IN_PROGRESS\",\"timestamp\":\"2026-10-05T11:00:00Z\",\"actor\":\"Priya Sharma\"},{\"status\":\"REVIEW_REQUESTED\",\"timestamp\":\"2026-10-06T15:00:00Z\",\"actor\":\"Priya Sharma\"},{\"status\":\"COMPLETED\",\"timestamp\":\"2026-10-06T16:30:00Z\",\"actor\":\"Dr. Sarah Jenkins\",\"note\":\"Quality confirmed.\"}]");

            taskRepository.saveAll(List.of(t1, t2, t3, t4));
        }
    }
}
