package com.skillsphere.model;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "project_tasks")
public class ProjectTask {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id", nullable = false)
    private ProjectIdea project;

    @Column(nullable = false, length = 160)
    private String title;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ProjectTaskStatus status = ProjectTaskStatus.TODO;

    @Column(name = "assignee_name", length = 120)
    private String assigneeName;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    public Long getId() { return id; }
    public ProjectIdea getProject() { return project; }
    public void setProject(ProjectIdea project) { this.project = project; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public ProjectTaskStatus getStatus() { return status; }
    public void setStatus(ProjectTaskStatus status) { this.status = status; }
    public String getAssigneeName() { return assigneeName; }
    public void setAssigneeName(String assigneeName) { this.assigneeName = assigneeName; }
    public Instant getCreatedAt() { return createdAt; }
}
