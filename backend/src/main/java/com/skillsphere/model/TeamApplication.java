package com.skillsphere.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "team_applications", uniqueConstraints = @UniqueConstraint(columnNames = {"team_id", "student_id"}))
public class TeamApplication {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "team_id", nullable = false)
    private Team team;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private TeamApplicationStatus status = TeamApplicationStatus.PENDING;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    public Long getId() { return id; }
    public Team getTeam() { return team; }
    public void setTeam(Team team) { this.team = team; }
    public Student getStudent() { return student; }
    public void setStudent(Student student) { this.student = student; }
    public TeamApplicationStatus getStatus() { return status; }
    public void setStatus(TeamApplicationStatus status) { this.status = status; }
    public Instant getCreatedAt() { return createdAt; }
}
