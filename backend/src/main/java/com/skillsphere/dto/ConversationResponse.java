package com.skillsphere.dto;

import java.util.List;

public record ConversationResponse(
    String id,
    String type,
    Long targetId,
    String name,
    String subtitle,
    List<MessageDto> messages
) {
    public record MessageDto(Long id, String sender, String text, String time, boolean isMe) {}
}
