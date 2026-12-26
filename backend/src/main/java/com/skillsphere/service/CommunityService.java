package com.skillsphere.service;

import com.skillsphere.dto.CommunityResponse;
import com.skillsphere.dto.CreateCommunityPostRequest;
import com.skillsphere.dto.CreateCommunityRequest;
import com.skillsphere.exception.ResourceNotFoundException;
import com.skillsphere.model.Community;
import com.skillsphere.model.CommunityMember;
import com.skillsphere.model.CommunityPost;
import com.skillsphere.model.Student;
import com.skillsphere.repository.CommunityMemberRepository;
import com.skillsphere.repository.CommunityPostRepository;
import com.skillsphere.repository.CommunityRepository;
import com.skillsphere.repository.StudentRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class CommunityService {

    private final CommunityRepository communityRepository;
    private final CommunityMemberRepository memberRepository;
    private final CommunityPostRepository postRepository;
    private final StudentRepository studentRepository;

    public CommunityService(
            CommunityRepository communityRepository,
            CommunityMemberRepository memberRepository,
            CommunityPostRepository postRepository,
            StudentRepository studentRepository
    ) {
        this.communityRepository = communityRepository;
        this.memberRepository = memberRepository;
        this.postRepository = postRepository;
        this.studentRepository = studentRepository;
    }

    private Student requireStudent(String email) {
        return studentRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found"));
    }

    private CommunityResponse toResponse(Community c, Student viewer, boolean joined) {
        boolean isCommunityAdmin = c.getCreatedBy() != null && c.getCreatedBy().getId().equals(viewer.getId());
        List<CommunityResponse.PostDto> posts = postRepository.findByCommunityIdOrderByCreatedAtDesc(c.getId()).stream()
                .map(p -> new CommunityResponse.PostDto(
                        p.getId(),
                        p.getAuthor().getFullName(),
                        p.getCreatedAt().toString(),
                        p.getContent(),
                        isCommunityAdmin || p.getAuthor().getId().equals(viewer.getId())
                ))
                .toList();
        return CommunityResponse.from(c, memberRepository.countByCommunityId(c.getId()), joined, posts);
    }

    @Transactional(readOnly = true)
    public List<CommunityResponse> list(String email) {
        Student me = requireStudent(email);
        Set<Long> myCommunities = memberRepository.findByStudentId(me.getId()).stream()
                .map(m -> m.getCommunity().getId()).collect(Collectors.toSet());
        return communityRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(c -> toResponse(c, me, myCommunities.contains(c.getId())))
                .toList();
    }

    @Transactional
    public CommunityResponse create(String email, CreateCommunityRequest req) {
        Student creator = requireStudent(email);
        String name = req.name().trim();
        if (communityRepository.existsByNameIgnoreCase(name)) {
            throw new IllegalStateException("A community with this name already exists");
        }
        Community c = new Community();
        c.setName(name);
        c.setCategory(req.category().trim());
        c.setDescription(req.description() != null ? req.description().trim() : "");
        c.setCreatedBy(creator);
        Community saved = communityRepository.save(c);

        CommunityMember member = new CommunityMember();
        member.setCommunity(saved);
        member.setStudent(creator);
        memberRepository.save(member);

        return toResponse(saved, creator, true);
    }

    @Transactional
    public CommunityResponse toggleJoin(String email, Long communityId, boolean join) {
        Student me = requireStudent(email);
        Community c = communityRepository.findById(communityId)
                .orElseThrow(() -> new ResourceNotFoundException("Community not found"));
        if (join && !memberRepository.existsByCommunityIdAndStudentId(communityId, me.getId())) {
            CommunityMember m = new CommunityMember();
            m.setCommunity(c);
            m.setStudent(me);
            memberRepository.save(m);
        } else if (!join) {
            memberRepository.findByCommunityIdAndStudentId(communityId, me.getId()).ifPresent(memberRepository::delete);
        }
        return toResponse(c, me, join);
    }

    @Transactional
    public CommunityResponse addPost(String email, Long communityId, CreateCommunityPostRequest req) {
        Student author = requireStudent(email);
        Community c = communityRepository.findById(communityId)
                .orElseThrow(() -> new ResourceNotFoundException("Community not found"));
        if (!memberRepository.existsByCommunityIdAndStudentId(communityId, author.getId())) {
            throw new AccessDeniedException("Join this community before posting");
        }
        CommunityPost post = new CommunityPost();
        post.setCommunity(c);
        post.setAuthor(author);
        post.setContent(req.content().trim());
        postRepository.save(post);
        return toResponse(c, author, true);
    }

    @Transactional
    public CommunityResponse deletePost(String email, Long communityId, Long postId) {
        Student me = requireStudent(email);
        Community c = communityRepository.findById(communityId)
                .orElseThrow(() -> new ResourceNotFoundException("Community not found"));
        CommunityPost post = postRepository.findByIdAndCommunityId(postId, communityId)
                .orElseThrow(() -> new ResourceNotFoundException("Post not found"));
        boolean isAuthor = post.getAuthor().getId().equals(me.getId());
        boolean isAdmin = c.getCreatedBy() != null && c.getCreatedBy().getId().equals(me.getId());
        if (!isAuthor && !isAdmin) {
            throw new AccessDeniedException("Only the post author or community creator can delete this post");
        }
        postRepository.delete(post);
        boolean joined = memberRepository.existsByCommunityIdAndStudentId(communityId, me.getId());
        return toResponse(c, me, joined);
    }
}
