package com.skillsphere.security;

import com.skillsphere.exception.RateLimitExceededException;
import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

@Component
public class LoginRateLimiter {

    private static final int MAX_ATTEMPTS = 10;
    private static final long WINDOW_SECONDS = 300;
    private static final int SWEEP_INTERVAL = 256;

    private final Map<String, Deque<Instant>> attempts = new ConcurrentHashMap<>();
    private final AtomicInteger calls = new AtomicInteger(0);

    public void checkAllowed(String key) {
        maybeSweep();
        Deque<Instant> timestamps = attempts.get(key);
        if (timestamps == null) return;

        Instant cutoff = Instant.now().minusSeconds(WINDOW_SECONDS);
        boolean emptyAfterPrune;
        synchronized (timestamps) {
            while (!timestamps.isEmpty() && timestamps.peekFirst().isBefore(cutoff)) {
                timestamps.pollFirst();
            }
            if (timestamps.size() >= MAX_ATTEMPTS) {
                throw new RateLimitExceededException("Too many login attempts. Please wait a few minutes and try again.");
            }
            emptyAfterPrune = timestamps.isEmpty();
        }
        if (emptyAfterPrune) {
            attempts.computeIfPresent(key, (k, dq) -> {
                synchronized (dq) {
                    return dq.isEmpty() ? null : dq;
                }
            });
        }
    }

    public void recordFailure(String key) {
        Instant now = Instant.now();
        Instant cutoff = now.minusSeconds(WINDOW_SECONDS);
        attempts.compute(key, (k, dq) -> {
            Deque<Instant> target = (dq != null) ? dq : new ArrayDeque<>();
            synchronized (target) {
                while (!target.isEmpty() && target.peekFirst().isBefore(cutoff)) {
                    target.pollFirst();
                }
                target.addLast(now);
            }
            return target;
        });
    }

    public void recordSuccess(String key) {
        attempts.remove(key);
    }

    private void maybeSweep() {
        if (calls.incrementAndGet() % SWEEP_INTERVAL != 0) return;
        Instant cutoff = Instant.now().minusSeconds(WINDOW_SECONDS);
        attempts.keySet().forEach(k -> attempts.computeIfPresent(k, (key, dq) -> {
            synchronized (dq) {
                while (!dq.isEmpty() && dq.peekFirst().isBefore(cutoff)) {
                    dq.pollFirst();
                }
                return dq.isEmpty() ? null : dq;
            }
        }));
    }
}
