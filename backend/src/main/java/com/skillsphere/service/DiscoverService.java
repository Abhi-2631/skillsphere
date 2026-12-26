package com.skillsphere.service;

import com.skillsphere.dto.StudentSummaryResponse;
import com.skillsphere.exception.ResourceNotFoundException;
import com.skillsphere.model.Connection;
import com.skillsphere.model.ConnectionStatus;
import com.skillsphere.model.SkillLevel;
import com.skillsphere.model.Student;
import com.skillsphere.model.StudentSkill;
import com.skillsphere.repository.ConnectionRepository;
import com.skillsphere.repository.StudentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class DiscoverService {

    private final StudentRepository studentRepository;
    private final ConnectionRepository connectionRepository;

    public DiscoverService(StudentRepository studentRepository, ConnectionRepository connectionRepository) {
        this.studentRepository = studentRepository;
        this.connectionRepository = connectionRepository;
    }

    private Student requireStudent(String email) {
        return studentRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));
    }

    @Transactional(readOnly = true)
    public List<StudentSummaryResponse> discover(String email, String query, String level, String branch, int page, int size) {
        Student me = requireStudent(email);
        List<Connection> myConnections = connectionRepository.findByRequesterIdOrRecipientId(me.getId(), me.getId());
        Map<Long, Connection> byOtherId = new HashMap<>();
        for (Connection c : myConnections) {
            Long otherId = c.getRequester().getId().equals(me.getId())
                    ? c.getRecipient().getId()
                    : c.getRequester().getId();
            byOtherId.put(otherId, c);
        }

        String q = query == null ? "" : query.trim().toLowerCase();
        String branchNorm = (branch == null || branch.equalsIgnoreCase("All")) ? "" : branch.trim().toLowerCase();
        SkillLevel parsedLevel = null;
        if (level != null && !level.isBlank() && !level.equalsIgnoreCase("All")) {
            try {
                parsedLevel = SkillLevel.valueOf(level.trim());
            } catch (IllegalArgumentException ex) {
                throw new IllegalArgumentException("Invalid skill level: " + level);
            }
        }
        final SkillLevel levelFilter = parsedLevel;

        int safePage = Math.max(0, page);
        int safeSize = Math.max(1, Math.min(size, 100));
        return studentRepository.findAll().stream()
                .filter(s -> !s.getId().equals(me.getId()))
                .filter(s -> branchNorm.isEmpty() || s.getBranch().toLowerCase().equals(branchNorm))
                .filter(s -> matchesQueryAndLevel(s, q, levelFilter))
                .skip((long) safePage * safeSize)
                .limit(safeSize)
                .map(s -> {
                    Connection c = byOtherId.get(s.getId());
                    String status = "NONE";
                    Long connId = null;
                    if (c != null) {
                        connId = c.getId();
                        if (c.getStatus() == ConnectionStatus.ACCEPTED) {
                            status = "CONNECTED";
                        } else if (c.getRequester().getId().equals(me.getId())) {
                            status = "PENDING_SENT";
                        } else {
                            status = "PENDING_RECEIVED";
                        }
                    }
                    return StudentSummaryResponse.from(s, status, connId);
                })
                .toList();
    }

    private boolean matchesQueryAndLevel(Student s, String q, SkillLevel levelFilter) {
        List<StudentSkill> matchingSkills = q.isEmpty()
                ? List.of()
                : s.getSkills().stream().filter(sk -> sk.getSkillName().toLowerCase().contains(q)).toList();

        boolean matchesNonSkill = q.isEmpty()
                || s.getFullName().toLowerCase().contains(q)
                || s.getCollege().toLowerCase().contains(q)
                || s.getBranch().toLowerCase().contains(q)
                || s.getLanguages().stream().anyMatch(l -> l.getLanguageName().toLowerCase().contains(q))
                || s.getInterests().stream().anyMatch(i -> i.toLowerCase().contains(q));

        if (!q.isEmpty() && !matchingSkills.isEmpty() && !matchesNonSkill) {
            return levelFilter == null || matchingSkills.stream().anyMatch(sk -> sk.getProficiency() == levelFilter);
        }
        boolean matchesLevel = levelFilter == null
                || s.getSkills().stream().anyMatch(sk -> sk.getProficiency() == levelFilter);
        return matchesLevel && (matchesNonSkill || !matchingSkills.isEmpty());
    }

    @Transactional
    public Map<String, Object> sendConnection(String email, Long targetStudentId) {
        Student me = requireStudent(email);
        if (me.getId().equals(targetStudentId)) {
            throw new IllegalArgumentException("You cannot connect with yourself");
        }
        Student target = studentRepository.findById(targetStudentId)
                .orElseThrow(() -> new ResourceNotFoundException("Target student not found"));

        var existing = connectionRepository.findBetween(me.getId(), target.getId());
        if (existing.isPresent()) {
            throw new IllegalStateException("Connection or request already exists");
        }

        Connection conn = new Connection();
        conn.setRequester(me);
        conn.setRecipient(target);
        conn.setStatus(ConnectionStatus.PENDING);
        Connection saved = connectionRepository.save(conn);
        return Map.of("connectionId", saved.getId(), "status", "PENDING_SENT");
    }

    @Transactional
    public Map<String, Object> acceptConnection(String email, Long connectionId) {
        Student me = requireStudent(email);
        Connection conn = connectionRepository.findByIdAndRecipientId(connectionId, me.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Incoming connection request not found"));
        conn.setStatus(ConnectionStatus.ACCEPTED);
        connectionRepository.save(conn);
        return Map.of("connectionId", conn.getId(), "status", "CONNECTED");
    }

    @Transactional
    public void removeConnection(String email, Long targetStudentId) {
        Student me = requireStudent(email);
        Connection conn = connectionRepository.findBetween(me.getId(), targetStudentId)
                .orElseThrow(() -> new ResourceNotFoundException("Connection not found"));
        connectionRepository.delete(conn);
    }
}
