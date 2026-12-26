package com.skillsphere.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

public class AuthRateLimitFilter extends OncePerRequestFilter {

    private static final int MAX_REQUESTS_PER_MINUTE = 10;
    private static final long WINDOW_MS = 60_000L;

    private static final class RateWindow {
        long windowStart;
        int count;

        RateWindow(long windowStart) {
            this.windowStart = windowStart;
            this.count = 0;
        }
    }

    private final Map<String, RateWindow> buckets = new ConcurrentHashMap<>();

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        if (!"POST".equalsIgnoreCase(request.getMethod())) {
            return true;
        }
        String path = request.getServletPath();
        return !"/api/auth/login".equals(path) && !"/api/auth/register".equals(path);
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {
        String key = request.getRemoteAddr() + ":" + request.getServletPath();
        long now = System.currentTimeMillis();

        if (buckets.size() > 5000) {
            buckets.entrySet().removeIf(e -> now - e.getValue().windowStart >= WINDOW_MS);
        }

        RateWindow window = buckets.computeIfAbsent(key, k -> new RateWindow(now));
        boolean blocked = false;
        long retryAfterSeconds = 60;

        synchronized (window) {
            if (now - window.windowStart >= WINDOW_MS) {
                window.windowStart = now;
                window.count = 1;
            } else if (window.count >= MAX_REQUESTS_PER_MINUTE) {
                blocked = true;
                retryAfterSeconds = Math.max(1, (WINDOW_MS - (now - window.windowStart)) / 1000);
            } else {
                window.count++;
            }
        }

        if (blocked) {
            response.setStatus(429);
            response.setHeader("Retry-After", String.valueOf(retryAfterSeconds));
            response.setContentType("application/json");
            response.getWriter().write("{\"error\":\"Too many attempts. Please wait a minute and try again.\"}");
            return;
        }

        filterChain.doFilter(request, response);
    }
}
