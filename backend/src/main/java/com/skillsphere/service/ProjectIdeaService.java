package com.skillsphere.service;

import com.skillsphere.dto.CreateProjectIdeaRequest;
import com.skillsphere.dto.CreateProjectTaskRequest;
import com.skillsphere.dto.ProjectIdeaResponse;
import com.skillsphere.exception.ResourceNotFoundException;
import com.skillsphere.model.*;
import com.skillsphere.repository.*;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class ProjectIdeaService {

    private final ProjectIdeaRepository projectRepository;
    private final ProjectStarRepository starRepository;
    private final ProjectCollaboratorRepository collabRepository;
    private final ProjectTaskRepository taskRepository;
    private final StudentRepository studentRepository;

    public ProjectIdeaService(
            ProjectIdeaRepository projectRepository,
            ProjectStarRepository starRepository,
            ProjectCollaboratorRepository collabRepository,
            ProjectTaskRepository taskRepository,
            StudentRepository studentRepository
    ) {
        this.projectRepository = projectRepository;
        this.starRepository = starRepository;
        this.collabRepository = collabRepository;
        this.taskRepository = taskRepository;
        this.studentRepository = studentRepository;
    }

    private Student requireStudent(String email) {
        return studentRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));
    }

    private ProjectIdeaResponse buildResponse(ProjectIdea p, Student me, boolean starred, boolean joined) {
        boolean isOwner = p.getAuthor().getId().equals(me.getId());
        List<ProjectIdeaResponse.TaskDto> tasks = taskRepository.findByProjectIdOrderByCreatedAtAsc(p.getId()).stream()
                .map(t -> new ProjectIdeaResponse.TaskDto(t.getId(), t.getTitle(), t.getStatus(), t.getAssigneeName()))
                .toList();
        return ProjectIdeaResponse.from(
                p,
                isOwner,
                starRepository.countByProjectId(p.getId()),
                starred,
                collabRepository.countByProjectId(p.getId()),
                joined,
                tasks
        );
    }

    private boolean isCollaboratorOrAuthor(ProjectIdea p, Student me) {
        return p.getAuthor().getId().equals(me.getId())
                || collabRepository.existsByProjectIdAndStudentId(p.getId(), me.getId());
    }

    private void requireCollaborator(ProjectIdea p, Student me) {
        if (!isCollaboratorOrAuthor(p, me)) {
            throw new AccessDeniedException("Join this project as a collaborator to manage tasks");
        }
    }

    private void requireAuthor(ProjectIdea p, Student me) {
        if (!p.getAuthor().getId().equals(me.getId())) {
            throw new AccessDeniedException("Only the project author can perform this action");
        }
    }

    @Transactional(readOnly = true)
    public List<ProjectIdeaResponse> list(String email, int page, int size) {
        Student me = requireStudent(email);
        Set<Long> myStars = starRepository.findByStudentId(me.getId()).stream()
                .map(s -> s.getProject().getId()).collect(Collectors.toSet());
        Set<Long> myJoins = collabRepository.findByStudentId(me.getId()).stream()
                .map(c -> c.getProject().getId()).collect(Collectors.toSet());

        int safePage = Math.max(0, page);
        int safeSize = Math.max(1, Math.min(size, 100));

        return projectRepository.findAllByOrderByCreatedAtDesc().stream()
                .skip((long) safePage * safeSize)
                .limit(safeSize)
                .map(p -> buildResponse(
                        p,
                        me,
                        myStars.contains(p.getId()),
                        p.getAuthor().getId().equals(me.getId()) || myJoins.contains(p.getId())
                ))
                .toList();
    }

    @Transactional
    public ProjectIdeaResponse create(String email, CreateProjectIdeaRequest req) {
        Student author = requireStudent(email);
        ProjectIdea idea = new ProjectIdea();
        idea.setTitle(req.title().trim());
        idea.setAuthor(author);
        idea.setStage(req.stage().trim());
        idea.setDescription(req.description() != null ? req.description().trim() : "");
        if (req.stack() != null) {
            req.stack().stream().map(String::trim).filter(s -> !s.isEmpty()).distinct().forEach(idea.getStack()::add);
        }
        ProjectIdea saved = projectRepository.save(idea);

        ProjectStar star = new ProjectStar();
        star.setProject(saved);
        star.setStudent(author);
        starRepository.save(star);

        ProjectCollaborator collab = new ProjectCollaborator();
        collab.setProject(saved);
        collab.setStudent(author);
        collabRepository.save(collab);

        return buildResponse(saved, author, true, true);
    }

    @Transactional
    public ProjectIdeaResponse star(String email, Long projectId, boolean add) {
        Student me = requireStudent(email);
        ProjectIdea p = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found"));
        if (add && !starRepository.existsByProjectIdAndStudentId(projectId, me.getId())) {
            ProjectStar star = new ProjectStar();
            star.setProject(p);
            star.setStudent(me);
            starRepository.save(star);
        } else if (!add) {
            starRepository.findByProjectIdAndStudentId(projectId, me.getId()).ifPresent(starRepository::delete);
        }
        return buildResponse(p, me, add, isCollaboratorOrAuthor(p, me));
    }

    @Transactional
    public ProjectIdeaResponse join(String email, Long projectId, boolean add) {
        Student me = requireStudent(email);
        ProjectIdea p = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found"));
        if (!add && p.getAuthor().getId().equals(me.getId())) {
            throw new IllegalArgumentException("Project author cannot leave their own project");
        }
        if (add && !collabRepository.existsByProjectIdAndStudentId(projectId, me.getId())) {
            ProjectCollaborator collab = new ProjectCollaborator();
            collab.setProject(p);
            collab.setStudent(me);
            collabRepository.save(collab);
        } else if (!add) {
            collabRepository.findByProjectIdAndStudentId(projectId, me.getId()).ifPresent(collabRepository::delete);
        }
        return buildResponse(p, me, starRepository.existsByProjectIdAndStudentId(projectId, me.getId()), isCollaboratorOrAuthor(p, me));
    }

    @Transactional
    public ProjectIdeaResponse addTask(String email, Long projectId, CreateProjectTaskRequest req) {
        Student me = requireStudent(email);
        ProjectIdea p = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found"));
        requireCollaborator(p, me);
        ProjectTask task = new ProjectTask();
        task.setProject(p);
        task.setTitle(req.title().trim());
        task.setStatus(ProjectTaskStatus.TODO);
        task.setAssigneeName((req.assigneeName() != null && !req.assigneeName().isBlank()) ? req.assigneeName().trim() : me.getFullName());
        taskRepository.save(task);
        return buildResponse(p, me, starRepository.existsByProjectIdAndStudentId(projectId, me.getId()), isCollaboratorOrAuthor(p, me));
    }

    @Transactional
    public ProjectIdeaResponse updateTaskStatus(String email, Long projectId, Long taskId, ProjectTaskStatus status) {
        Student me = requireStudent(email);
        ProjectIdea p = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found"));
        requireCollaborator(p, me);
        ProjectTask task = taskRepository.findByIdAndProjectId(taskId, projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));
        task.setStatus(status);
        taskRepository.save(task);
        return buildResponse(p, me, starRepository.existsByProjectIdAndStudentId(projectId, me.getId()), isCollaboratorOrAuthor(p, me));
    }

    @Transactional
    public ProjectIdeaResponse deleteTask(String email, Long projectId, Long taskId) {
        Student me = requireStudent(email);
        ProjectIdea p = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found"));
        requireAuthor(p, me);
        ProjectTask task = taskRepository.findByIdAndProjectId(taskId, projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));
        taskRepository.delete(task);
        return buildResponse(p, me, starRepository.existsByProjectIdAndStudentId(projectId, me.getId()), isCollaboratorOrAuthor(p, me));
    }
}
