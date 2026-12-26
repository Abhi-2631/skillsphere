package com.skillsphere.service;

import com.skillsphere.dto.CreateEventRequest;
import com.skillsphere.dto.EventResponse;
import com.skillsphere.model.Event;
import com.skillsphere.model.EventRegistration;
import com.skillsphere.model.Student;
import com.skillsphere.repository.EventRegistrationRepository;
import com.skillsphere.repository.EventRepository;
import com.skillsphere.repository.StudentRepository;
import com.skillsphere.exception.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class EventService {

    private final EventRepository eventRepository;
    private final EventRegistrationRepository registrationRepository;
    private final StudentRepository studentRepository;

    public EventService(
            EventRepository eventRepository,
            EventRegistrationRepository registrationRepository,
            StudentRepository studentRepository
    ) {
        this.eventRepository = eventRepository;
        this.registrationRepository = registrationRepository;
        this.studentRepository = studentRepository;
    }

    private Student requireStudent(String email) {
        return studentRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));
    }

    @Transactional(readOnly = true)
    public List<EventResponse> listEvents(String email, String category, String query, int page, int size) {
        Student me = requireStudent(email);
        Set<Long> myEventIds = registrationRepository.findByStudentId(me.getId()).stream()
                .map(r -> r.getEvent().getId())
                .collect(Collectors.toSet());

        String catNorm = (category == null || category.equalsIgnoreCase("All")) ? "" : category.trim().toLowerCase();
        String q = query == null ? "" : query.trim().toLowerCase();

        int safePage = Math.max(0, page);
        int safeSize = Math.max(1, Math.min(size, 100));
        return eventRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(e -> catNorm.isEmpty() || e.getCategory().toLowerCase().equals(catNorm))
                .filter(e -> q.isEmpty()
                        || e.getTitle().toLowerCase().contains(q)
                        || e.getOrganizerName().toLowerCase().contains(q)
                        || e.getTags().stream().anyMatch(t -> t.toLowerCase().contains(q)))
                .skip((long) safePage * safeSize)
                .limit(safeSize)
                .map(e -> EventResponse.from(
                        e,
                        registrationRepository.countByEventId(e.getId()),
                        myEventIds.contains(e.getId())
                ))
                .toList();
    }

    @Transactional
    public EventResponse createEvent(String email, CreateEventRequest req) {
        Student organizer = requireStudent(email);
        Event event = new Event();
        event.setTitle(req.title().trim());
        event.setCategory(req.category().trim());
        event.setOrganizer(organizer);
        String rawOrg = (req.organizer() != null && !req.organizer().isBlank())
                ? req.organizer().trim()
                : organizer.getFullName() + " • " + organizer.getCollege();
        String orgName = rawOrg.length() > 160 ? rawOrg.substring(0, 160) : rawOrg;
        event.setOrganizerName(orgName);
        event.setEventDate(req.date().trim());
        event.setMode((req.mode() != null && !req.mode().isBlank()) ? req.mode().trim() : "Online");
        event.setPrize((req.prize() != null && !req.prize().isBlank()) ? req.prize().trim() : "Certificates & Recognition");
        event.setDescription(req.description() != null ? req.description().trim() : "");
        if (req.tags() != null) {
            req.tags().stream().map(String::trim).filter(t -> !t.isEmpty()).distinct().forEach(event.getTags()::add);
        }

        Event saved = eventRepository.save(event);
        EventRegistration reg = new EventRegistration();
        reg.setEvent(saved);
        reg.setStudent(organizer);
        registrationRepository.save(reg);

        return EventResponse.from(saved, 1L, true);
    }

    @Transactional
    public EventResponse register(String email, Long eventId) {
        Student me = requireStudent(email);
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found"));
        if (!registrationRepository.existsByEventIdAndStudentId(eventId, me.getId())) {
            EventRegistration reg = new EventRegistration();
            reg.setEvent(event);
            reg.setStudent(me);
            registrationRepository.save(reg);
        }
        return EventResponse.from(event, registrationRepository.countByEventId(eventId), true);
    }

    @Transactional
    public EventResponse unregister(String email, Long eventId) {
        Student me = requireStudent(email);
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found"));
        registrationRepository.findByEventIdAndStudentId(eventId, me.getId())
                .ifPresent(registrationRepository::delete);
        return EventResponse.from(event, registrationRepository.countByEventId(eventId), false);
    }
}
