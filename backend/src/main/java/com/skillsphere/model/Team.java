package com.skillsphere.model;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "teams")
public class Team {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(name = "event_name", length = 180)
    private String eventName;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "lead_id", nullable = false)
    private Student lead;

    @Column(name = "max_members", nullable = false)
    private int maxMembers = 4;

    @Column(columnDefinition = "TEXT")
    private String description;

    @ElementCollection(fetch = FetchType.LAZY)
    @CollectionTable(name = "team_roles", joinColumns = @JoinColumn(name = "team_id"))
    @Column(name = "role_name", length = 80)
    private List<String> neededRoles = new ArrayList<>();

    @ElementCollection(fetch = FetchType.LAZY)
    @CollectionTable(name = "team_skills", joinColumns = @JoinColumn(name = "team_id"))
    @Column(name = "skill_name", length = 80)
    private List<String> skillsRequired = new ArrayList<>();

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    public Long getId() { return id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getEventName() { return eventName; }
    public void setEventName(String eventName) { this.eventName = eventName; }
    public Student getLead() { return lead; }
    public void setLead(Student lead) { this.lead = lead; }
    public int getMaxMembers() { return maxMembers; }
    public void setMaxMembers(int maxMembers) { this.maxMembers = maxMembers; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public List<String> getNeededRoles() { return neededRoles; }
    public List<String> getSkillsRequired() { return skillsRequired; }
    public Instant getCreatedAt() { return createdAt; }
}
