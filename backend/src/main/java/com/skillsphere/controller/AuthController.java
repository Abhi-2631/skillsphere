package com.skillsphere.controller;

import com.skillsphere.dto.AuthResponse;
import com.skillsphere.dto.LoginRequest;
import com.skillsphere.dto.RegisterRequest;
import com.skillsphere.security.LoginRateLimiter;
import com.skillsphere.service.AuthService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final LoginRateLimiter rateLimiter;

    public AuthController(AuthService authService, LoginRateLimiter rateLimiter) {
        this.authService = authService;
        this.rateLimiter = rateLimiter;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse register(@Valid @RequestBody RegisterRequest request) {
        return authService.register(request);
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request, HttpServletRequest httpRequest) {
        String key = httpRequest.getRemoteAddr() + ":" + request.email().trim().toLowerCase();
        rateLimiter.checkAllowed(key);
        try {
            AuthResponse response = authService.login(request);
            rateLimiter.recordSuccess(key);
            return response;
        } catch (AuthenticationException ex) {
            rateLimiter.recordFailure(key);
            throw ex;
        }
    }
}
