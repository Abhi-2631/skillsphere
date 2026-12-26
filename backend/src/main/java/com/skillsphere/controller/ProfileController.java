package com.skillsphere.controller;

import com.skillsphere.dto.*;
import com.skillsphere.service.ProfileService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/profile/me")
public class ProfileController {

    private final ProfileService profileService;

    public ProfileController(ProfileService profileService) {
        this.profileService = profileService;
    }
   
    @GetMapping("/student/{studentId}")
    public ProfileResponse getStudentProfile(@PathVariable Long studentId) {
        return profileService.getProfileById(studentId);
    }


    @GetMapping
    public ProfileResponse getMyProfile(Authentication auth) {
        return profileService.getProfile(auth.getName());
    }

    @PutMapping
    public ProfileResponse updateMyProfile(Authentication auth, @Valid @RequestBody UpdateProfileRequest request) {
        return profileService.updateProfile(auth.getName(), request);
    }

    @PostMapping("/skills")
    public ProfileResponse addSkill(Authentication auth, @Valid @RequestBody SkillRequest request) {
        return profileService.addSkill(auth.getName(), request);
    }

    @PatchMapping("/skills/{skillId}")
    public ProfileResponse updateSkillLevel(
            Authentication auth,
            @PathVariable Long skillId,
            @Valid @RequestBody UpdateSkillLevelRequest request
    ) {
        return profileService.updateSkillLevel(auth.getName(), skillId, request.level());
    }

    @DeleteMapping("/skills/{skillId}")
    public ProfileResponse deleteSkill(Authentication auth, @PathVariable Long skillId) {
        return profileService.deleteSkill(auth.getName(), skillId);
    }

    @PostMapping("/languages")
    public ProfileResponse addLanguage(Authentication auth, @Valid @RequestBody LanguageRequest request) {
        return profileService.addLanguage(auth.getName(), request);
    }

    @DeleteMapping("/languages/{languageId}")
    public ProfileResponse deleteLanguage(Authentication auth, @PathVariable Long languageId) {
        return profileService.deleteLanguage(auth.getName(), languageId);
    }

    @PostMapping("/interests")
    public ProfileResponse addInterest(Authentication auth, @Valid @RequestBody InterestRequest request) {
        return profileService.addInterest(auth.getName(), request.interest());
    }

    @DeleteMapping("/interests")
    public ProfileResponse deleteInterest(Authentication auth, @RequestParam String name) {
        return profileService.deleteInterest(auth.getName(), name);
    }

    @PostMapping("/projects")
    public ProfileResponse addProject(Authentication auth, @Valid @RequestBody ProjectRequest request) {
        return profileService.addProject(auth.getName(), request);
    }

    @DeleteMapping("/projects/{projectId}")
    public ProfileResponse deleteProject(Authentication auth, @PathVariable Long projectId) {
        return profileService.deleteProject(auth.getName(), projectId);
    }
}
