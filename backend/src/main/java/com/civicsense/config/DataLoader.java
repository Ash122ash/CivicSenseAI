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
    private final PasswordEncoder passwordEncoder;

    public DataLoader(UserRepository userRepository,
                      IncidentRepository incidentRepository,
                      PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.incidentRepository = incidentRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        // Seed default users if none exist
        if (userRepository.count() == 0) {
            String encodedPass = passwordEncoder.encode("Password123!");

            User admin = new User("admin@civicsense.gov", encodedPass, "Dr. Sarah Jenkins", Role.MUNICIPAL_ADMIN, "WARD-01");
            User superAdmin = new User("superadmin@civicsense.gov", encodedPass, "Chief Commissioner V. Nair", Role.SUPER_ADMIN, "WARD-01");
            User worker1 = new User("worker.rahul@civicsense.gov", encodedPass, "Rahul Kumar (Crew Alpha)", Role.FIELD_WORKER, "WARD-12");
            User worker2 = new User("worker.priya@civicsense.gov", encodedPass, "Priya Sharma (Crew Beta)", Role.FIELD_WORKER, "WARD-04");
            User citizen = new User("citizen@example.com", encodedPass, "Alex Mercer", Role.CITIZEN, "WARD-12");

            userRepository.saveAll(List.of(admin, superAdmin, worker1, worker2, citizen));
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

            incidentRepository.saveAll(List.of(inc1, inc2, inc3, inc4, inc5));
        }
    }
}
