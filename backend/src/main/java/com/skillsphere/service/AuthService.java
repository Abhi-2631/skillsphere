package com.skillsphere.service;

import com.skillsphere.dto.AuthResponse;
import com.skillsphere.dto.LoginRequest;
import com.skillsphere.dto.ProfileResponse;
import com.skillsphere.dto.RegisterRequest;
import com.skillsphere.exception.ResourceNotFoundException;
import com.skillsphere.model.Student;
import com.skillsphere.repository.StudentRepository;
import com.skillsphere.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final StudentRepository studentRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    public AuthService(
            StudentRepository studentRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            AuthenticationManager authenticationManager
    ) {
        this.studentRepository = studentRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
    }

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        String normalizedEmail = req.email().trim().toLowerCase();
        if (studentRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new IllegalStateException("An account with this email already exists");
        }

        Student student = new Student();
        student.setFullName(req.fullName().trim());
        student.setEmail(normalizedEmail);
        student.setPasswordHash(passwordEncoder.encode(req.password()));
        student.setCollege(req.college().trim());
        student.setBranch(req.branch().trim());
        student.setAcademicYear(req.academicYear() != null ? req.academicYear().trim() : "1st Year");
        student.setBio("");

        Student saved = studentRepository.save(student);
        String token = jwtService.generateToken(saved.getEmail());
        return new AuthResponse(token, "Bearer", ProfileResponse.from(saved));
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest req) {
        String normalizedEmail = req.email().trim().toLowerCase();
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(normalizedEmail, req.password())
        );
        Student student = studentRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new ResourceNotFoundException("Student account not found"));
        String token = jwtService.generateToken(student.getEmail());
        return new AuthResponse(token, "Bearer", ProfileResponse.from(student));
    }
}
