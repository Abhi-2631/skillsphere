package com.skillsphere.service;

import com.skillsphere.dto.CreateTeamRequest;
import com.skillsphere.dto.TeamResponse;
import com.skillsphere.exception.ResourceNotFoundException;
import com.skillsphere.model.Student;
import com.skillsphere.model.Team;
import com.skillsphere.model.TeamApplication;
import com.skillsphere.model.TeamApplicationStatus;
import com.skillsphere.repository.StudentRepository;
import com.skillsphere.repository.TeamApplicationRepository;
import com.skillsphere.repository.TeamRepository;
import com.skillsphere.websocket.ChatWebSocketHandler;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class TeamService {

    private final TeamRepository teamRepository;
    private final TeamApplicationRepository appRepository;
    private final StudentRepository studentRepository;
    private final ChatWebSocketHandler webSocketHandler;

    public TeamService(
            TeamRepository teamRepository,
            TeamApplicationRepository appRepository,
            StudentRepository studentRepository,
            ChatWebSocketHandler webSocketHandler
    ) {
        this.teamRepository = teamRepository;
        this.appRepository = appRepository;
        this.studentRepository = studentRepository;
        this.webSocketHandler = webSocketHandler;
    }

    private void pushTeamUpdateAfterCommit(Long studentId, Long teamId) {
        Runnable send = () -> webSocketHandler.pushToStudent(
                studentId,
                Map.of("type", "TEAM_UPDATE", "teamId", teamId)
        );
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    send.run();
                }
            });
        } else {
            send.run();
        }
    }

    private Student requireStudent(String email) {
        return studentRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));
    }

    private TeamResponse buildResponse(Team t, Student me, Map<Long, TeamApplicationStatus> myStatuses) {
        boolean isOwner = t.getLead().getId().equals(me.getId());
        long accepted = appRepository.countByTeamIdAndStatus(t.getId(), TeamApplicationStatus.ACCEPTED);
        String status = isOwner ? "LEAD" : (myStatuses.containsKey(t.getId()) ? myStatuses.get(t.getId()).name() : "NONE");
        List<TeamResponse.ApplicantDto> pending = isOwner
                ? appRepository.findByTeamIdAndStatus(t.getId(), TeamApplicationStatus.PENDING).stream()
                        .map(a -> new TeamResponse.ApplicantDto(
                                a.getId(),
                                a.getStudent().getId(),
                                a.getStudent().getFullName(),
                                a.getStudent().getCollege()))
                        .toList()
                : List.of();
        List<TeamResponse.ApplicantDto> members = isOwner
                ? appRepository.findByTeamIdAndStatus(t.getId(), TeamApplicationStatus.ACCEPTED).stream()
                        .map(a -> new TeamResponse.ApplicantDto(
                                a.getId(),
                                a.getStudent().getId(),
                                a.getStudent().getFullName(),
                                a.getStudent().getCollege()))
                        .toList()
                : List.of();
        return TeamResponse.from(t, accepted, status, isOwner, pending, members);
    }

    @Transactional(readOnly = true)
    public List<TeamResponse> listTeams(String email, int page, int size) {
        Student me = requireStudent(email);
        Map<Long, TeamApplicationStatus> myStatuses = appRepository.findByStudentId(me.getId()).stream()
                .collect(Collectors.toMap(a -> a.getTeam().getId(), TeamApplication::getStatus, (a, b) -> a));
        int safePage = Math.max(0, page);
        int safeSize = Math.max(1, Math.min(size, 100));
        return teamRepository.findAllByOrderByCreatedAtDesc().stream()
                .skip((long) safePage * safeSize)
                .limit(safeSize)
                .map(t -> buildResponse(t, me, myStatuses))
                .toList();
    }

    @Transactional
    public TeamResponse createTeam(String email, CreateTeamRequest req) {
        Student lead = requireStudent(email);
        Team team = new Team();
        team.setName(req.name().trim());
        team.setEventName((req.event() != null && !req.event().isBlank()) ? req.event().trim() : "General Collaboration");
        team.setLead(lead);
        team.setMaxMembers(req.maxMembers() != null ? req.maxMembers() : 4);
        team.setDescription(req.description() != null ? req.description().trim() : "");
        if (req.neededRoles() != null) {
            req.neededRoles().stream().map(String::trim).filter(r -> !r.isEmpty()).distinct().forEach(team.getNeededRoles()::add);
        }
        if (req.skillsRequired() != null) {
            req.skillsRequired().stream().map(String::trim).filter(s -> !s.isEmpty()).distinct().forEach(team.getSkillsRequired()::add);
        }
        Team saved = teamRepository.save(team);
        return TeamResponse.from(saved, 0L, "LEAD", true, List.of(), List.of());
    }

    @Transactional
    public TeamResponse updateTeam(String email, Long teamId, CreateTeamRequest req) {
        Student me = requireStudent(email);
        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new ResourceNotFoundException("Team not found"));
        if (!team.getLead().getId().equals(me.getId())) {
            throw new AccessDeniedException("Only the team lead can update this team");
        }

        long accepted = appRepository.countByTeamIdAndStatus(teamId, TeamApplicationStatus.ACCEPTED);
        int newMax = req.maxMembers() != null ? req.maxMembers() : team.getMaxMembers();
        if (newMax < 1 + accepted) {
            throw new IllegalArgumentException("Max members cannot be less than current team size (" + (1 + accepted) + ")");
        }

        team.setName(req.name().trim());
        team.setEventName(req.event().trim());
        team.setMaxMembers(newMax);
        team.setDescription(req.description().trim());

        team.getNeededRoles().clear();
        if (req.neededRoles() != null) {
            req.neededRoles().stream()
                    .map(String::trim)
                    .filter(r -> !r.isEmpty())
                    .distinct()
                    .forEach(team.getNeededRoles()::add);
        }

        team.getSkillsRequired().clear();
        if (req.skillsRequired() != null) {
            req.skillsRequired().stream()
                    .map(String::trim)
                    .filter(s -> !s.isEmpty())
                    .distinct()
                    .forEach(team.getSkillsRequired()::add);
        }

        Team saved = teamRepository.save(team);

        List<Long> memberIds = appRepository.findByTeamIdAndStatus(teamId, TeamApplicationStatus.ACCEPTED).stream()
                .map(a -> a.getStudent().getId())
                .toList();
        for (Long memberId : memberIds) {
            pushTeamUpdateAfterCommit(memberId, teamId);
        }

        return buildResponse(saved, me, Map.of());
    }

    @Transactional
    public TeamResponse apply(String email, Long teamId) {
        Student me = requireStudent(email);
        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new ResourceNotFoundException("Team not found"));
        if (team.getLead().getId().equals(me.getId())) {
            throw new IllegalArgumentException("Team lead cannot apply to their own team");
        }
        long accepted = appRepository.countByTeamIdAndStatus(teamId, TeamApplicationStatus.ACCEPTED);
        Optional<TeamApplication> existing = appRepository.findByTeamIdAndStudentId(teamId, me.getId());
        if (existing.isPresent()) {
            return TeamResponse.from(team, accepted, existing.get().getStatus().name(), false, List.of(), List.of());
        }
        if (1 + accepted >= team.getMaxMembers()) {
            throw new IllegalStateException("This team is already full");
        }
        TeamApplication app = new TeamApplication();
        app.setTeam(team);
        app.setStudent(me);
        app.setStatus(TeamApplicationStatus.PENDING);
        appRepository.save(app);

        pushTeamUpdateAfterCommit(team.getLead().getId(), teamId);
        return TeamResponse.from(team, accepted, "PENDING", false, List.of(), List.of());
    }

    @Transactional
    public TeamResponse approve(String email, Long teamId, Long applicationId) {
        Student me = requireStudent(email);
        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new ResourceNotFoundException("Team not found"));
        if (!team.getLead().getId().equals(me.getId())) {
            throw new AccessDeniedException("Only the team lead can approve applicants");
        }
        TeamApplication app = appRepository.findByIdAndTeamId(applicationId, teamId)
                .orElseThrow(() -> new ResourceNotFoundException("Application not found"));
        long accepted = appRepository.countByTeamIdAndStatus(teamId, TeamApplicationStatus.ACCEPTED);
        if (app.getStatus() != TeamApplicationStatus.ACCEPTED && 1 + accepted >= team.getMaxMembers()) {
            throw new IllegalStateException("Cannot approve: team is already at maximum capacity");
        }
        app.setStatus(TeamApplicationStatus.ACCEPTED);
        appRepository.save(app);

        pushTeamUpdateAfterCommit(app.getStudent().getId(), teamId);
        return buildResponse(team, me, Map.of());
    }

    @Transactional
    public TeamResponse rejectOrRemove(String email, Long teamId, Long applicationId) {
        Student me = requireStudent(email);
        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new ResourceNotFoundException("Team not found"));
        if (!team.getLead().getId().equals(me.getId())) {
            throw new AccessDeniedException("Only the team lead can reject applicants or remove members");
        }
        TeamApplication app = appRepository.findByIdAndTeamId(applicationId, teamId)
                .orElseThrow(() -> new ResourceNotFoundException("Application or member not found"));
        Long studentId = app.getStudent().getId();
        appRepository.delete(app);

        pushTeamUpdateAfterCommit(studentId, teamId);
        return buildResponse(team, me, Map.of());
    }

    @Transactional
    public TeamResponse withdraw(String email, Long teamId) {
        Student me = requireStudent(email);
        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new ResourceNotFoundException("Team not found"));
        if (team.getLead().getId().equals(me.getId())) {
            throw new IllegalArgumentException("Team lead cannot withdraw from their own team");
        }
        appRepository.findByTeamIdAndStudentId(teamId, me.getId()).ifPresent(appRepository::delete);
        long accepted = appRepository.countByTeamIdAndStatus(teamId, TeamApplicationStatus.ACCEPTED);

        pushTeamUpdateAfterCommit(team.getLead().getId(), teamId);
        return TeamResponse.from(team, accepted, "NONE", false, List.of(), List.of());
    }
}
