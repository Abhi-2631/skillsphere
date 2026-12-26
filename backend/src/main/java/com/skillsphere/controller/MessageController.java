package com.skillsphere.controller;

import com.skillsphere.dto.ConversationResponse;
import com.skillsphere.dto.SendMessageRequest;
import com.skillsphere.service.MessageService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/messages")
public class MessageController {
    private final MessageService messageService;
    public MessageController(MessageService messageService) { this.messageService = messageService; }

    @GetMapping("/conversations")
    public List<ConversationResponse> conversations(Authentication auth) {
        return messageService.listConversations(auth.getName());
    }

    @PostMapping("/direct/{recipientId}")
    @ResponseStatus(HttpStatus.CREATED)
    public ConversationResponse.MessageDto sendDirect(
            Authentication auth,
            @PathVariable Long recipientId,
            @Valid @RequestBody SendMessageRequest req
    ) {
        return messageService.sendDirect(auth.getName(), recipientId, req);
    }

    @PostMapping("/team/{teamId}")
    @ResponseStatus(HttpStatus.CREATED)
    public ConversationResponse.MessageDto sendTeam(
            Authentication auth,
            @PathVariable Long teamId,
            @Valid @RequestBody SendMessageRequest req
    ) {
        return messageService.sendTeam(auth.getName(), teamId, req);
    }
}
