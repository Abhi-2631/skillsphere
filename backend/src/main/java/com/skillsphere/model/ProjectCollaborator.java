package com.skillsphere.model;

import jakarta.persistence.*;

@Entity
@Table(name = "project_collaborators", uniqueConstraints = @UniqueConstraint(columnNames = {"project_id", "student_id"}))
public class ProjectCollaborator {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id", nullable = false)
    private ProjectIdea project;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    public Long getId() { return id; }
    public ProjectIdea getProject() { return project; }
    public void setProject(ProjectIdea project) { this.project = project; }
    public Student getStudent() { return student; }
    public void setStudent(Student student) { this.student = student; }
}
