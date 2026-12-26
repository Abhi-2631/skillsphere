package com.skillsphere.controller;

import com.skillsphere.dto.CreateProjectIdeaRequest;
import com.skillsphere.dto.CreateProjectTaskRequest;
import com.skillsphere.dto.ProjectIdeaResponse;
import com.skillsphere.dto.UpdateProjectTaskStatusRequest;
import com.skillsphere.service.ProjectIdeaService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/projects")
public class ProjectController {
    private final ProjectIdeaService projectService;
    public ProjectController(ProjectIdeaService projectService) { this.projectService = projectService; }

    @GetMapping
    public List<ProjectIdeaResponse> list(
            Authentication auth,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size
    ) {
        return projectService.list(auth.getName(), page, size);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProjectIdeaResponse create(Authentication auth, @Valid @RequestBody CreateProjectIdeaRequest req) {
        return projectService.create(auth.getName(), req);
    }

    @PostMapping("/{projectId}/star")
    public ProjectIdeaResponse star(Authentication auth, @PathVariable Long projectId) {
        return projectService.star(auth.getName(), projectId, true);
    }

    @DeleteMapping("/{projectId}/star")
    public ProjectIdeaResponse unstar(Authentication auth, @PathVariable Long projectId) {
        return projectService.star(auth.getName(), projectId, false);
    }

    @PostMapping("/{projectId}/join")
    public ProjectIdeaResponse join(Authentication auth, @PathVariable Long projectId) {
        return projectService.join(auth.getName(), projectId, true);
    }

    @DeleteMapping("/{projectId}/join")
    public ProjectIdeaResponse leave(Authentication auth, @PathVariable Long projectId) {
        return projectService.join(auth.getName(), projectId, false);
    }

    @PostMapping("/{projectId}/tasks")
    @ResponseStatus(HttpStatus.CREATED)
    public ProjectIdeaResponse addTask(
            Authentication auth,
            @PathVariable Long projectId,
            @Valid @RequestBody CreateProjectTaskRequest req
    ) {
        return projectService.addTask(auth.getName(), projectId, req);
    }

    @PatchMapping("/{projectId}/tasks/{taskId}")
    public ProjectIdeaResponse updateTaskStatus(
            Authentication auth,
            @PathVariable Long projectId,
            @PathVariable Long taskId,
            @Valid @RequestBody UpdateProjectTaskStatusRequest req
    ) {
        return projectService.updateTaskStatus(auth.getName(), projectId, taskId, req.status());
    }

    @DeleteMapping("/{projectId}/tasks/{taskId}")
    public ProjectIdeaResponse deleteTask(
            Authentication auth,
            @PathVariable Long projectId,
            @PathVariable Long taskId
    ) {
        return projectService.deleteTask(auth.getName(), projectId, taskId);
    }
}
