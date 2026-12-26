package com.skillsphere.controller;

import com.skillsphere.dto.CreateEventRequest;
import com.skillsphere.dto.EventResponse;
import com.skillsphere.service.EventService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/events")
public class EventController {

    private final EventService eventService;

    public EventController(EventService eventService) {
        this.eventService = eventService;
    }

    @GetMapping
    public List<EventResponse> list(
            Authentication auth,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size
    ) {
        return eventService.listEvents(auth.getName(), category, q, page, size);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public EventResponse create(Authentication auth, @Valid @RequestBody CreateEventRequest request) {
        return eventService.createEvent(auth.getName(), request);
    }

    @PostMapping("/{eventId}/register")
    public EventResponse register(Authentication auth, @PathVariable Long eventId) {
        return eventService.register(auth.getName(), eventId);
    }

    @DeleteMapping("/{eventId}/register")
    public EventResponse unregister(Authentication auth, @PathVariable Long eventId) {
        return eventService.unregister(auth.getName(), eventId);
    }
}
