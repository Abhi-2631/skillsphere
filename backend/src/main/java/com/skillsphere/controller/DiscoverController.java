package com.skillsphere.controller;

import com.skillsphere.dto.StudentSummaryResponse;
import com.skillsphere.service.DiscoverService;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/students")
public class DiscoverController {

    private final DiscoverService discoverService;

    public DiscoverController(DiscoverService discoverService) {
        this.discoverService = discoverService;
    }

    @GetMapping
    public List<StudentSummaryResponse> discover(
            Authentication auth,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String level,
            @RequestParam(required = false) String branch,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size
    ) {
        return discoverService.discover(auth.getName(), q, level, branch, page, size);
    }

    @PostMapping("/{studentId}/connect")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> connect(Authentication auth, @PathVariable Long studentId) {
        return discoverService.sendConnection(auth.getName(), studentId);
    }

    @PostMapping("/connections/{connectionId}/accept")
    public Map<String, Object> accept(Authentication auth, @PathVariable Long connectionId) {
        return discoverService.acceptConnection(auth.getName(), connectionId);
    }

    @DeleteMapping("/{studentId}/connect")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void disconnect(Authentication auth, @PathVariable Long studentId) {
        discoverService.removeConnection(auth.getName(), studentId);
    }
}
