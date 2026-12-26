package com.skillsphere.model;

import jakarta.persistence.*;

@Entity
@Table(name = "student_languages", uniqueConstraints = @UniqueConstraint(columnNames = {"student_id", "language_name"}))
public class StudentLanguage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @Column(name = "language_name", nullable = false, length = 60)
    private String languageName;

    @Column(nullable = false, length = 30)
    private String proficiency;

    public Long getId() { return id; }
    public Student getStudent() { return student; }
    public void setStudent(Student student) { this.student = student; }
    public String getLanguageName() { return languageName; }
    public void setLanguageName(String languageName) { this.languageName = languageName; }
    public String getProficiency() { return proficiency; }
    public void setProficiency(String proficiency) { this.proficiency = proficiency; }
}
