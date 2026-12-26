package com.skillsphere.dto;

import com.skillsphere.model.Community;
import java.util.List;

public record CommunityResponse(
    Long id,
    String name,
    String category,
    long members,
    boolean joined,
    String description,
    List<PostDto> posts
) {
    public record PostDto(Long id, String author, String time, String content, boolean canDelete) {}

    public static CommunityResponse from(Community c, long members, boolean joined, List<PostDto> posts) {
        return new CommunityResponse(c.getId(), c.getName(), c.getCategory(), members, joined, c.getDescription(), posts);
    }
}
