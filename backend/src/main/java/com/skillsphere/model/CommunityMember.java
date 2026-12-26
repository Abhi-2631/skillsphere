package com.skillsphere.model;

import jakarta.persistence.*;

@Entity
@Table(name = "community_members", uniqueConstraints = @UniqueConstraint(columnNames = {"community_id", "student_id"}))
public class CommunityMember {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "community_id", nullable = false)
    private Community community;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    public Long getId() { return id; }
    public Community getCommunity() { return community; }
    public void setCommunity(Community community) { this.community = community; }
    public Student getStudent() { return student; }
    public void setStudent(Student student) { this.student = student; }
}
