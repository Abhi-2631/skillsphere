package com.skillsphere.dto;

import com.skillsphere.model.Event;
import java.util.List;

public record EventResponse(
    Long id,
    String title,
    String category,
    String organizer,
    String date,
    String mode,
    String prize,
    long participants,
    boolean registered,
    List<String> tags,
    String description
) {
    public static EventResponse from(Event e, long participants, boolean registered) {
        return new EventResponse(
            e.getId(),
            e.getTitle(),
            e.getCategory(),
            e.getOrganizerName(),
            e.getEventDate(),
            e.getMode(),
            e.getPrize(),
            participants,
            registered,
            List.copyOf(e.getTags()),
            e.getDescription()
        );
    }
}
