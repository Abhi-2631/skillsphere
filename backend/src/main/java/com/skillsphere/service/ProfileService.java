package com.skillsphere.service;

import com.skillsphere.dto.*;
import com.skillsphere.exception.ResourceNotFoundException;
import com.skillsphere.model.*;
import com.skillsphere.repository.*;
import java.util.Objects;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProfileService {

    private final StudentRepository studentRepository;
    private final StudentSkillRepository skillRepository;
    private final StudentLanguageRepository languageRepository;
    private final StudentProjectRepository projectRepository;

    public ProfileService(
            StudentRepository studentRepository,
            StudentSkillRepository skillRepository,
            StudentLanguageRepository languageRepository,
            StudentProjectRepository projectRepository
    ) {
        this.studentRepository = studentRepository;
        this.skillRepository = skillRepository;
        this.languageRepository = languageRepository;
        this.projectRepository = projectRepository;
    }

    private Student requireStudent(String email) {
        return studentRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));
    }

    @Transactional(readOnly = true)
    public ProfileResponse getProfile(String email) {
        return ProfileResponse.from(requireStudent(email));
    }

    @Transactional
    public ProfileResponse updateProfile(String email, UpdateProfileRequest req) {
        Student student = requireStudent(email);
        student.setFullName(req.fullName().trim());
        student.setCollege(req.college().trim());
        student.setBranch(req.branch().trim());
        if (req.academicYear() != null) student.setAcademicYear(req.academicYear().trim());
        if (req.bio() != null) student.setBio(req.bio().trim());
        return ProfileResponse.from(studentRepository.save(student));
    }

    @Transactional
    public ProfileResponse addSkill(String email, SkillRequest req) {
        Student student = requireStudent(email);
        String name = req.name().trim();
        if (skillRepository.existsByStudentIdAndSkillNameIgnoreCase(student.getId(), name)) {
            throw new IllegalStateException("Skill already exists on your profile");
        }
        StudentSkill skill = new StudentSkill();
        skill.setStudent(student);
        skill.setSkillName(name);
        skill.setProficiency(req.level());
        StudentSkill saved = skillRepository.save(skill);
        if (student.getSkills().stream().noneMatch(x -> Objects.equals(x.getId(), saved.getId()))) {
            student.getSkills().add(saved);
        }
        return ProfileResponse.from(student);
    }

    @Transactional
    public ProfileResponse updateSkillLevel(String email, Long skillId, SkillLevel level) {
        Student student = requireStudent(email);
        StudentSkill skill = skillRepository.findByIdAndStudentId(skillId, student.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Skill not found"));
        skill.setProficiency(level);
        skillRepository.save(skill);
        return ProfileResponse.from(requireStudent(email));
    }

    @Transactional
    public ProfileResponse deleteSkill(String email, Long skillId) {
        Student student = requireStudent(email);
        StudentSkill skill = skillRepository.findByIdAndStudentId(skillId, student.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Skill not found"));
        student.getSkills().remove(skill);
        skillRepository.delete(skill);
        return ProfileResponse.from(studentRepository.save(student));
    }

    @Transactional
    public ProfileResponse addLanguage(String email, LanguageRequest req) {
        Student student = requireStudent(email);
        String name = req.name().trim();
        if (languageRepository.existsByStudentIdAndLanguageNameIgnoreCase(student.getId(), name)) {
            throw new IllegalStateException("Language already exists on your profile");
        }
        StudentLanguage lang = new StudentLanguage();
        lang.setStudent(student);
        lang.setLanguageName(name);
        lang.setProficiency(req.level().trim());
        StudentLanguage saved = languageRepository.save(lang);
        if (student.getLanguages().stream().noneMatch(x -> Objects.equals(x.getId(), saved.getId()))) {
            student.getLanguages().add(saved);
        }
        return ProfileResponse.from(student);
    }

    @Transactional
    public ProfileResponse deleteLanguage(String email, Long languageId) {
        Student student = requireStudent(email);
        StudentLanguage lang = languageRepository.findByIdAndStudentId(languageId, student.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Language not found"));
        student.getLanguages().remove(lang);
        languageRepository.delete(lang);
        return ProfileResponse.from(studentRepository.save(student));
    }

    @Transactional
    public ProfileResponse addInterest(String email, String interest) {
        Student student = requireStudent(email);
        String clean = interest.trim();
        boolean exists = student.getInterests().stream().anyMatch(i -> i.equalsIgnoreCase(clean));
        if (exists) {
            throw new IllegalStateException("Interest already exists on your profile");
        }
        student.getInterests().add(clean);
        return ProfileResponse.from(studentRepository.save(student));
    }

    @Transactional
    public ProfileResponse deleteInterest(String email, String interest) {
        Student student = requireStudent(email);
        student.getInterests().removeIf(i -> i.equalsIgnoreCase(interest.trim()));
        return ProfileResponse.from(studentRepository.save(student));
    }

    @Transactional
    public ProfileResponse addProject(String email, ProjectRequest req) {
        Student student = requireStudent(email);
        StudentProject project = new StudentProject();
        project.setStudent(student);
        project.setTitle(req.title().trim());
        project.setTechStack(req.stack() != null ? req.stack().trim() : "");
        project.setDescription(req.description() != null ? req.description().trim() : "");
        StudentProject saved = projectRepository.save(project);
        if (student.getProjects().stream().noneMatch(x -> Objects.equals(x.getId(), saved.getId()))) {
            student.getProjects().add(saved);
        }
        return ProfileResponse.from(student);
    }

    @Transactional
    public ProfileResponse deleteProject(String email, Long projectId) {
        Student student = requireStudent(email);
        StudentProject project = projectRepository.findByIdAndStudentId(projectId, student.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Project not found"));
        student.getProjects().remove(project);
        projectRepository.delete(project);
        return ProfileResponse.from(studentRepository.save(student));
    }

          @Transactional(readOnly = true)
    public ProfileResponse getProfileById(Long studentId) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));
        return ProfileResponse.publicFrom(student);
    }

}
