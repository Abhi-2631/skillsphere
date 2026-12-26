package com.skillsphere.controller;

import com.skillsphere.dto.CommunityResponse;
import com.skillsphere.dto.CreateCommunityPostRequest;
import com.skillsphere.dto.CreateCommunityRequest;
import com.skillsphere.service.CommunityService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/communities")
public class CommunityController {
    private final CommunityService communityService;
    public CommunityController(CommunityService communityService) { this.communityService = communityService; }

    @GetMapping
    public List<CommunityResponse> list(Authentication auth) {
        return communityService.list(auth.getName());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CommunityResponse create(Authentication auth, @Valid @RequestBody CreateCommunityRequest req) {
        return communityService.create(auth.getName(), req);
    }

    @PostMapping("/{communityId}/join")
    public CommunityResponse join(Authentication auth, @PathVariable Long communityId) {
        return communityService.toggleJoin(auth.getName(), communityId, true);
    }

    @DeleteMapping("/{communityId}/join")
    public CommunityResponse leave(Authentication auth, @PathVariable Long communityId) {
        return communityService.toggleJoin(auth.getName(), communityId, false);
    }

    @PostMapping("/{communityId}/posts")
    @ResponseStatus(HttpStatus.CREATED)
    public CommunityResponse addPost(
            Authentication auth,
            @PathVariable Long communityId,
            @Valid @RequestBody CreateCommunityPostRequest req
    ) {
        return communityService.addPost(auth.getName(), communityId, req);
    }

    @DeleteMapping("/{communityId}/posts/{postId}")
    public CommunityResponse deletePost(
            Authentication auth,
            @PathVariable Long communityId,
            @PathVariable Long postId
    ) {
        return communityService.deletePost(auth.getName(), communityId, postId);
    }
}
