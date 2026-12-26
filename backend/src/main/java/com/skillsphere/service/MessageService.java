package com.skillsphere.service;

import com.skillsphere.dto.ConversationResponse;
import com.skillsphere.dto.SendMessageRequest;
import com.skillsphere.exception.ResourceNotFoundException;
import com.skillsphere.model.ChatMessage;
import com.skillsphere.model.ConnectionStatus;
import com.skillsphere.model.Student;
import com.skillsphere.model.Team;
import com.skillsphere.model.TeamApplicationStatus;
import com.skillsphere.repository.ChatMessageRepository;
import com.skillsphere.repository.ConnectionRepository;
import com.skillsphere.repository.StudentRepository;
import com.skillsphere.repository.TeamApplicationRepository;
import com.skillsphere.repository.TeamRepository;
import com.skillsphere.websocket.ChatWebSocketHandler;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class MessageService {

    private final ChatMessageRepository messageRepository;
    private final StudentRepository studentRepository;
    private final TeamRepository teamRepository;
    private final TeamApplicationRepository teamAppRepository;
    private final ConnectionRepository connectionRepository;
    private final ChatWebSocketHandler webSocketHandler;

    public MessageService(
            ChatMessageRepository messageRepository,
            StudentRepository studentRepository,
            TeamRepository teamRepository,
            TeamApplicationRepository teamAppRepository,
            ConnectionRepository connectionRepository,
            ChatWebSocketHandler webSocketHandler
    ) {
        this.messageRepository = messageRepository;
        this.studentRepository = studentRepository;
        this.teamRepository = teamRepository;
        this.teamAppRepository = teamAppRepository;
        this.connectionRepository = connectionRepository;
        this.webSocketHandler = webSocketHandler;
    }

    private Student requireStudent(String email) {
        return studentRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));
    }

    @Transactional(readOnly = true)
    public List<ConversationResponse> listConversations(String email) {
        Student me = requireStudent(email);
        List<ConversationResponse> result = new ArrayList<>();

        // Direct message threads grouped by the other student
        Map<Long, List<ChatMessage>> byPeer = new LinkedHashMap<>();
        Map<Long, Student> peerMap = new HashMap<>();
        for (ChatMessage m : messageRepository.findDirectMessagesFor(me.getId())) {
            Student peer = m.getSender().getId().equals(me.getId()) ? m.getRecipient() : m.getSender();
            if (peer == null) continue;
            peerMap.put(peer.getId(), peer);
            byPeer.computeIfAbsent(peer.getId(), k -> new ArrayList<>()).add(m);
        }

        for (Map.Entry<Long, List<ChatMessage>> entry : byPeer.entrySet()) {
            Student peer = peerMap.get(entry.getKey());
            List<ConversationResponse.MessageDto> msgs = entry.getValue().stream()
                    .map(m -> new ConversationResponse.MessageDto(
                            m.getId(),
                            m.getSender().getFullName(),
                            m.getBody(),
                            m.getSentAt().toString(),
                            m.getSender().getId().equals(me.getId())
                    ))
                    .toList();
            result.add(new ConversationResponse(
                    "direct-" + peer.getId(),
                    "Direct",
                    peer.getId(),
                    peer.getFullName(),
                    peer.getCollege() + " • " + peer.getBranch(),
                    msgs
            ));
        }

        // Team chats for teams the user leads or is accepted into
        Set<Long> seenTeams = new LinkedHashSet<>();
        List<Team> myTeams = new ArrayList<>(teamRepository.findByLeadId(me.getId()));
        teamAppRepository.findByStudentIdAndStatus(me.getId(), TeamApplicationStatus.ACCEPTED).forEach(a -> myTeams.add(a.getTeam()));

        for (Team t : myTeams) {
            if (!seenTeams.add(t.getId())) continue;
            List<ConversationResponse.MessageDto> msgs = messageRepository.findByTeamIdOrderBySentAtAsc(t.getId()).stream()
                    .map(m -> new ConversationResponse.MessageDto(
                            m.getId(),
                            m.getSender().getFullName(),
                            m.getBody(),
                            m.getSentAt().toString(),
                            m.getSender().getId().equals(me.getId())
                    ))
                    .toList();
            result.add(new ConversationResponse(
                    "team-" + t.getId(),
                    "Team",
                    t.getId(),
                    "Team " + t.getName(),
                    t.getEventName() != null ? t.getEventName() : "Team Chat",
                    msgs
            ));
        }

        return result;
    }

    @Transactional
    public ConversationResponse.MessageDto sendDirect(String email, Long recipientId, SendMessageRequest req) {
        Student me = requireStudent(email);
        if (me.getId().equals(recipientId)) {
            throw new IllegalArgumentException("You cannot message yourself");
        }
        Student recipient = studentRepository.findById(recipientId)
                .orElseThrow(() -> new ResourceNotFoundException("Recipient student not found"));
        boolean connected = connectionRepository.findBetween(me.getId(), recipient.getId())
                .map(c -> c.getStatus() == ConnectionStatus.ACCEPTED)
                .orElse(false);
        if (!connected) {
            throw new AccessDeniedException("You must be connected with this student to send direct messages");
        }
        ChatMessage msg = new ChatMessage();
        msg.setSender(me);
        msg.setRecipient(recipient);
        msg.setBody(req.body().trim());
        ChatMessage saved = messageRepository.save(msg);
        ConversationResponse.MessageDto dtoForRecipient = new ConversationResponse.MessageDto(
                saved.getId(), me.getFullName(), saved.getBody(), saved.getSentAt().toString(), false
        );
        webSocketHandler.pushToStudent(recipient.getId(), Map.of(
                "type", "NEW_MESSAGE",
                "conversationId", "direct-" + me.getId(),
                "message", dtoForRecipient
        ));
        return new ConversationResponse.MessageDto(saved.getId(), me.getFullName(), saved.getBody(), saved.getSentAt().toString(), true);
    }

    @Transactional
    public ConversationResponse.MessageDto sendTeam(String email, Long teamId, SendMessageRequest req) {
        Student me = requireStudent(email);
        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new ResourceNotFoundException("Team not found"));
        boolean isMember = team.getLead().getId().equals(me.getId())
                || teamAppRepository.existsByTeamIdAndStudentIdAndStatus(teamId, me.getId(), TeamApplicationStatus.ACCEPTED);
        if (!isMember) {
            throw new AccessDeniedException("Only approved team members can post in team chat");
        }
        ChatMessage msg = new ChatMessage();
        msg.setSender(me);
        msg.setTeam(team);
        msg.setBody(req.body().trim());
        ChatMessage saved = messageRepository.save(msg);
        ConversationResponse.MessageDto dtoForPeers = new ConversationResponse.MessageDto(
                saved.getId(), me.getFullName(), saved.getBody(), saved.getSentAt().toString(), false
        );
        Set<Long> memberIds = new HashSet<>();
        memberIds.add(team.getLead().getId());
        teamAppRepository.findByTeamIdAndStatus(teamId, TeamApplicationStatus.ACCEPTED)
                .forEach(a -> memberIds.add(a.getStudent().getId()));
        memberIds.remove(me.getId());
        webSocketHandler.pushToStudents(memberIds, Map.of(
                "type", "NEW_MESSAGE",
                "conversationId", "team-" + teamId,
                "message", dtoForPeers
        ));
        return new ConversationResponse.MessageDto(saved.getId(), me.getFullName(), saved.getBody(), saved.getSentAt().toString(), true);
    }
}
