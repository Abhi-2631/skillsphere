package com.skillsphere.controller;

import com.skillsphere.dto.CreateTeamRequest;
import com.skillsphere.dto.TeamResponse;
import com.skillsphere.service.TeamService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/teams")
public class TeamController {
    private final TeamService teamService;
    public TeamController(TeamService teamService) { this.teamService = teamService; }

    @GetMapping
    public List<TeamResponse> list(
            Authentication auth,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size
    ) {
        return teamService.listTeams(auth.getName(), page, size);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public TeamResponse create(Authentication auth, @Valid @RequestBody CreateTeamRequest req) {
        return teamService.createTeam(auth.getName(), req);
    }

    @PostMapping("/{teamId}/apply")
    public TeamResponse apply(Authentication auth, @PathVariable Long teamId) {
        return teamService.apply(auth.getName(), teamId);
    }

    @PostMapping("/{teamId}/applications/{applicationId}/approve")
    public TeamResponse approve(Authentication auth, @PathVariable Long teamId, @PathVariable Long applicationId) {
        return teamService.approve(auth.getName(), teamId, applicationId);
    }

        @PutMapping("/{teamId}")
    public TeamResponse update(
            Authentication auth,
            @PathVariable Long teamId,
            @Valid @RequestBody CreateTeamRequest req
    ) {
        return teamService.updateTeam(auth.getName(), teamId, req);
    }


    @DeleteMapping("/{teamId}/applications/{applicationId}")
    public TeamResponse rejectOrRemove(Authentication auth, @PathVariable Long teamId, @PathVariable Long applicationId) {
        return teamService.rejectOrRemove(auth.getName(), teamId, applicationId);
    }

    @DeleteMapping("/{teamId}/apply")
    public TeamResponse withdraw(Authentication auth, @PathVariable Long teamId) {
        return teamService.withdraw(auth.getName(), teamId);
    }
}
