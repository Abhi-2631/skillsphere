package com.skillsphere.websocket;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillsphere.model.Student;
import com.skillsphere.repository.StudentRepository;
import com.skillsphere.security.CustomUserDetailsService;
import com.skillsphere.security.JwtService;
import jakarta.annotation.PreDestroy;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.util.Collection;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.*;

@Component
public class ChatWebSocketHandler extends TextWebSocketHandler {

    private static final long AUTH_TIMEOUT_SECONDS = 10;

    private final ObjectMapper objectMapper;
    private final JwtService jwtService;
    private final CustomUserDetailsService userDetailsService;
    private final StudentRepository studentRepository;
    private final Map<Long, Set<WebSocketSession>> sessionsByStudent = new ConcurrentHashMap<>();
    private final Map<String, ScheduledFuture<?>> pendingAuthTimers = new ConcurrentHashMap<>();
    private final ScheduledExecutorService authTimeoutScheduler = Executors.newSingleThreadScheduledExecutor(r -> {
        Thread t = new Thread(r, "ws-auth-timeout");
        t.setDaemon(true);
        return t;
    });

    public ChatWebSocketHandler(
            ObjectMapper objectMapper,
            JwtService jwtService,
            CustomUserDetailsService userDetailsService,
            StudentRepository studentRepository
    ) {
        this.objectMapper = objectMapper;
        this.jwtService = jwtService;
        this.userDetailsService = userDetailsService;
        this.studentRepository = studentRepository;
    }

    @PreDestroy
    public void shutdown() {
        authTimeoutScheduler.shutdownNow();
    }

    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        ScheduledFuture<?> future = authTimeoutScheduler.schedule(() -> {
            if (session.isOpen() && session.getAttributes().get("studentId") == null) {
                try {
                    session.close(CloseStatus.POLICY_VIOLATION);
                } catch (Exception ignored) {
                }
            }
            pendingAuthTimers.remove(session.getId());
        }, AUTH_TIMEOUT_SECONDS, TimeUnit.SECONDS);
        pendingAuthTimers.put(session.getId(), future);
    }

    private void cancelAuthTimer(WebSocketSession session) {
        ScheduledFuture<?> future = pendingAuthTimers.remove(session.getId());
        if (future != null) future.cancel(false);
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) throws Exception {
        if (session.getAttributes().get("studentId") != null) {
            return;
        }
        try {
            JsonNode node = objectMapper.readTree(message.getPayload());
            if (!"AUTH".equals(node.path("type").asText())) {
                cancelAuthTimer(session);
                session.close(CloseStatus.POLICY_VIOLATION);
                return;
            }
            String token = node.path("token").asText("");
            if (token.isBlank()) {
                cancelAuthTimer(session);
                session.close(CloseStatus.POLICY_VIOLATION);
                return;
            }
            String email = jwtService.extractSubject(token);
            UserDetails details = userDetailsService.loadUserByUsername(email);
            if (!jwtService.isTokenValid(token, details)) {
                cancelAuthTimer(session);
                session.close(CloseStatus.POLICY_VIOLATION);
                return;
            }
            Student student = studentRepository.findByEmailIgnoreCase(email).orElse(null);
            if (student == null) {
                cancelAuthTimer(session);
                session.close(CloseStatus.POLICY_VIOLATION);
                return;
            }
            cancelAuthTimer(session);
            session.getAttributes().put("studentId", student.getId());
            session.getAttributes().put("email", student.getEmail());
            sessionsByStudent.computeIfAbsent(student.getId(), k -> ConcurrentHashMap.newKeySet()).add(session);
            synchronized (session) {
                if (session.isOpen()) {
                    session.sendMessage(new TextMessage("{\"type\":\"AUTH_OK\"}"));
                }
            }
        } catch (Exception ex) {
            cancelAuthTimer(session);
            if (session.isOpen()) {
                session.close(CloseStatus.POLICY_VIOLATION);
            }
        }
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        cancelAuthTimer(session);
        Long studentId = (Long) session.getAttributes().get("studentId");
        if (studentId != null) {
            sessionsByStudent.computeIfPresent(studentId, (id, set) -> {
                set.remove(session);
                return set.isEmpty() ? null : set;
            });
        }
    }

    public void pushToStudent(Long studentId, Object payload) {
        Set<WebSocketSession> sessions = sessionsByStudent.get(studentId);
        if (sessions == null || sessions.isEmpty()) return;
        final TextMessage text;
        try {
            text = new TextMessage(objectMapper.writeValueAsString(payload));
        } catch (Exception ignored) {
            return;
        }
        for (WebSocketSession s : sessions) {
            if (!s.isOpen()) continue;
            try {
                synchronized (s) {
                    if (s.isOpen()) {
                        s.sendMessage(text);
                    }
                }
            } catch (Exception ignored) {
            }
        }
    }

    public void pushToStudents(Collection<Long> studentIds, Object payload) {
        for (Long id : studentIds) {
            pushToStudent(id, payload);
        }
    }
}
