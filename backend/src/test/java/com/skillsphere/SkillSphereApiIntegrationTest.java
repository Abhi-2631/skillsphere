package com.skillsphere;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class SkillSphereApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private record RegisteredUser(long id, String token) {}

    private RegisteredUser registerStudent(String name, String email, String college, String branch) throws Exception {
        String body = """
            {"fullName":"%s","email":"%s","password":"password123","college":"%s","branch":"%s","academicYear":"3rd Year"}
            """.formatted(name, email, college, branch);
        MvcResult res = mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.token").isNotEmpty())
            .andReturn();
        JsonNode json = objectMapper.readTree(res.getResponse().getContentAsString());
        return new RegisteredUser(json.get("student").get("id").asLong(), json.get("token").asText());
    }

    @Test
    void healthAndUnauthorizedGuardWork() throws Exception {
        mockMvc.perform(get("/api/health"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("UP"));

        mockMvc.perform(get("/api/profile/me"))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.error").value("Unauthorized"));
    }

    @Test
    void profileSkillsAndDuplicateValidationWork() throws Exception {
        RegisteredUser alice = registerStudent("Alice Verma", "alice.test@college.edu", "IIIT Lucknow", "CSE");

        mockMvc.perform(post("/api/profile/me/skills")
                .header("Authorization", "Bearer " + alice.token())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\":\"Spring Boot\",\"level\":\"Advanced\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.skills.length()").value(1))
            .andExpect(jsonPath("$.skills[0].id").isNumber())
            .andExpect(jsonPath("$.skills[0].name").value("Spring Boot"));

        mockMvc.perform(post("/api/profile/me/skills")
                .header("Authorization", "Bearer " + alice.token())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\":\"Spring Boot\",\"level\":\"Expert\"}"))
            .andExpect(status().isConflict());

        // Invalid path variable returns consistent JSON 400
        mockMvc.perform(delete("/api/profile/me/skills/not-a-number")
                .header("Authorization", "Bearer " + alice.token()))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.error").isNotEmpty());
    }

    @Test
    void directMessagesRequireAcceptedConnection() throws Exception {
        RegisteredUser alice = registerStudent("Alice DM", "alice.dm@college.edu", "IIIT Lucknow", "CSE");
        RegisteredUser bob = registerStudent("Bob DM", "bob.dm@college.edu", "IIT Kanpur", "IT");

        // Blocked before connection
        mockMvc.perform(post("/api/messages/direct/" + bob.id())
                .header("Authorization", "Bearer " + alice.token())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"body\":\"Hello before connecting\"}"))
            .andExpect(status().isForbidden());

        // Connect and accept
        MvcResult connRes = mockMvc.perform(post("/api/students/" + bob.id() + "/connect")
                .header("Authorization", "Bearer " + alice.token()))
            .andExpect(status().isCreated())
            .andReturn();
        long connId = objectMapper.readTree(connRes.getResponse().getContentAsString()).get("connectionId").asLong();

        mockMvc.perform(post("/api/students/connections/" + connId + "/accept")
                .header("Authorization", "Bearer " + bob.token()))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("CONNECTED"));

        // Allowed after connection
        mockMvc.perform(post("/api/messages/direct/" + bob.id())
                .header("Authorization", "Bearer " + alice.token())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"body\":\"Hello after connecting!\"}"))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.text").value("Hello after connecting!"));
    }

    @Test
    void teamApprovalRejectRemoveAndChatPermissionsWork() throws Exception {
        RegisteredUser lead = registerStudent("Lead User", "lead.team@college.edu", "IIIT Lucknow", "CSE");
        RegisteredUser dev = registerStudent("Dev User", "dev.team@college.edu", "NIT Surathkal", "CSE");

        MvcResult teamRes = mockMvc.perform(post("/api/teams")
                .header("Authorization", "Bearer " + lead.token())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\":\"AlphaSquad\",\"event\":\"Winter Hack\",\"maxMembers\":2,\"neededRoles\":[\"Backend\"],\"skillsRequired\":[\"Java\"],\"description\":\"Test\"}"))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.leadEmail").doesNotExist())
            .andReturn();
        long teamId = objectMapper.readTree(teamRes.getResponse().getContentAsString()).get("id").asLong();

        // Lead cannot withdraw from their own team
        mockMvc.perform(delete("/api/teams/" + teamId + "/apply")
                .header("Authorization", "Bearer " + lead.token()))
            .andExpect(status().isBadRequest());

        // Dev applies
        mockMvc.perform(post("/api/teams/" + teamId + "/apply")
                .header("Authorization", "Bearer " + dev.token()))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.membershipStatus").value("PENDING"));

        // Pending applicant cannot post in team chat
        mockMvc.perform(post("/api/messages/team/" + teamId)
                .header("Authorization", "Bearer " + dev.token())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"body\":\"Sneaking in\"}"))
            .andExpect(status().isForbidden());

        // Fetch applicationId as lead
        MvcResult listRes = mockMvc.perform(get("/api/teams")
                .header("Authorization", "Bearer " + lead.token()))
            .andExpect(status().isOk())
            .andReturn();
        long appId = objectMapper.readTree(listRes.getResponse().getContentAsString())
                .get(0).get("pendingApplicants").get(0).get("id").asLong();

        // Non-lead cannot approve
        mockMvc.perform(post("/api/teams/" + teamId + "/applications/" + appId + "/approve")
                .header("Authorization", "Bearer " + dev.token()))
            .andExpect(status().isForbidden());

        // Lead approves -> team chat works
        mockMvc.perform(post("/api/teams/" + teamId + "/applications/" + appId + "/approve")
                .header("Authorization", "Bearer " + lead.token()))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.membersCount").value(2));

        // Idempotent re-apply by already-accepted member preserves ACCEPTED status even when team is full
        mockMvc.perform(post("/api/teams/" + teamId + "/apply")
                .header("Authorization", "Bearer " + dev.token()))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.membershipStatus").value("ACCEPTED"));

        mockMvc.perform(post("/api/messages/team/" + teamId)
                .header("Authorization", "Bearer " + dev.token())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"body\":\"Glad to join!\"}"))
            .andExpect(status().isCreated());

        // Lead removes member -> team chat blocked again
        mockMvc.perform(delete("/api/teams/" + teamId + "/applications/" + appId)
                .header("Authorization", "Bearer " + lead.token()))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.membersCount").value(1));

        mockMvc.perform(post("/api/messages/team/" + teamId)
                .header("Authorization", "Bearer " + dev.token())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"body\":\"After removal\"}"))
            .andExpect(status().isForbidden());
    }

    @Test
    void communityMembershipAndPostDeletionWork() throws Exception {
        RegisteredUser admin = registerStudent("Comm Admin", "admin.comm@college.edu", "IIIT Lucknow", "CSE");
        RegisteredUser member = registerStudent("Comm Member", "member.comm@college.edu", "BITS Pilani", "AI");
        RegisteredUser outsider = registerStudent("Outsider", "outsider.comm@college.edu", "DTU", "ECE");

        MvcResult commRes = mockMvc.perform(post("/api/communities")
                .header("Authorization", "Bearer " + admin.token())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"name\":\"Spring Boot Hub\",\"category\":\"Engineering\",\"description\":\"Backend devs\"}"))
            .andExpect(status().isCreated())
            .andReturn();
        long commId = objectMapper.readTree(commRes.getResponse().getContentAsString()).get("id").asLong();

        // Non-member cannot post
        mockMvc.perform(post("/api/communities/" + commId + "/posts")
                .header("Authorization", "Bearer " + member.token())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"content\":\"Unjoined post\"}"))
            .andExpect(status().isForbidden());

        // Member joins and posts
        mockMvc.perform(post("/api/communities/" + commId + "/join")
                .header("Authorization", "Bearer " + member.token()))
            .andExpect(status().isOk());

        MvcResult postRes = mockMvc.perform(post("/api/communities/" + commId + "/posts")
                .header("Authorization", "Bearer " + member.token())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"content\":\"Hello community!\"}"))
            .andExpect(status().isCreated())
            .andReturn();
        long postId = objectMapper.readTree(postRes.getResponse().getContentAsString())
                .get("posts").get(0).get("id").asLong();

        // Outsider cannot delete member's post
        mockMvc.perform(delete("/api/communities/" + commId + "/posts/" + postId)
                .header("Authorization", "Bearer " + outsider.token()))
            .andExpect(status().isForbidden());

        // Community creator (admin) can delete the post
        mockMvc.perform(delete("/api/communities/" + commId + "/posts/" + postId)
                .header("Authorization", "Bearer " + admin.token()))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.posts").isEmpty());
    }

    @Test
    void projectTaskBoardPermissionsAndPaginationWork() throws Exception {
        RegisteredUser owner = registerStudent("Proj Owner", "owner.proj@college.edu", "IIIT Lucknow", "CSE");
        RegisteredUser outsider = registerStudent("Proj Outsider", "outsider.proj@college.edu", "NIT", "IT");

        MvcResult p1 = mockMvc.perform(post("/api/projects")
                .header("Authorization", "Bearer " + owner.token())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"title\":\"CampusNav\",\"stage\":\"In Progress\",\"stack\":[\"React\"],\"description\":\"Map\"}"))
            .andExpect(status().isCreated())
            .andReturn();
        long projectId = objectMapper.readTree(p1.getResponse().getContentAsString()).get("id").asLong();

        // Author cannot leave their own project
        mockMvc.perform(delete("/api/projects/" + projectId + "/join")
                .header("Authorization", "Bearer " + owner.token()))
            .andExpect(status().isBadRequest());

        // Outsider cannot add task
        mockMvc.perform(post("/api/projects/" + projectId + "/tasks")
                .header("Authorization", "Bearer " + outsider.token())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"title\":\"Unauthorized task\"}"))
            .andExpect(status().isForbidden());

        // Owner adds task -> moves to DONE -> deletes
        MvcResult tRes = mockMvc.perform(post("/api/projects/" + projectId + "/tasks")
                .header("Authorization", "Bearer " + owner.token())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"title\":\"Build WebSocket chat\"}"))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.tasks[0].status").value("TODO"))
            .andReturn();
        long taskId = objectMapper.readTree(tRes.getResponse().getContentAsString())
                .get("tasks").get(0).get("id").asLong();

        mockMvc.perform(patch("/api/projects/" + projectId + "/tasks/" + taskId)
                .header("Authorization", "Bearer " + owner.token())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"status\":\"DONE\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.tasks[0].status").value("DONE"));

        mockMvc.perform(delete("/api/projects/" + projectId + "/tasks/" + taskId)
                .header("Authorization", "Bearer " + owner.token()))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.tasks").isEmpty());

        // Pagination check
        mockMvc.perform(get("/api/projects?page=0&size=1")
                .header("Authorization", "Bearer " + owner.token()))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(1));
    }
}
