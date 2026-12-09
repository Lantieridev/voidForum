package com.voidforum.domain.service;

import com.voidforum.domain.model.Post;
import com.voidforum.domain.model.Role;
import com.voidforum.domain.model.User;
import com.voidforum.domain.port.in.PostUseCase;
import com.voidforum.domain.port.out.CommentRepositoryPort;
import com.voidforum.domain.port.out.PostRepositoryPort;
import com.voidforum.domain.port.out.UserRepositoryPort;
import com.voidforum.domain.port.out.VoteRepositoryPort;
import com.voidforum.dto.PagedResponseDto;
import com.voidforum.dto.PostCreateDto;
import com.voidforum.dto.PostResponseDto;
import com.voidforum.exception.ForbiddenException;
import com.voidforum.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PostServiceImpl implements PostUseCase {

    private final PostRepositoryPort postRepositoryPort;
    private final UserRepositoryPort userRepositoryPort;
    private final CommentRepositoryPort commentRepositoryPort;
    private final VoteRepositoryPort voteRepositoryPort;

    @Override
    public PostResponseDto createPost(PostCreateDto request, String username) {
        User author = userRepositoryPort.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario no encontrado"));

        Post post = Post.builder()
                .title(request.getTitle())
                .content(request.getContent())
                .tags(request.getTags())
                .authorId(author.getId())
                .authorUsername(author.getUsername())
                .createdAt(LocalDateTime.now())
                .build();

        return mapToResponseDto(postRepositoryPort.save(post));
    }

    private static final int MAX_PAGE_SIZE = 50;

    @Override
    public PagedResponseDto<PostResponseDto> getAllPosts(String sort, int page, int size) {
        return paginate(getAllPosts(sort), page, size);
    }

    @Override
    public PagedResponseDto<PostResponseDto> searchPosts(String query, int page, int size) {
        return paginate(searchPosts(query), page, size);
    }

    @Override
    public PagedResponseDto<PostResponseDto> searchByTag(String tag, int page, int size) {
        return paginate(searchByTag(tag), page, size);
    }

    @Override
    public PagedResponseDto<PostResponseDto> searchByAuthor(String username, int page, int size) {
        return paginate(searchByAuthor(username), page, size);
    }

    @Override
    public PagedResponseDto<PostResponseDto> searchByContent(String content, int page, int size) {
        return paginate(searchByContent(content), page, size);
    }

    @Override
    public PagedResponseDto<PostResponseDto> getFeed(List<String> followingIds, String sort, int page, int size) {
        return paginate(getFeed(followingIds, sort), page, size);
    }

    private PagedResponseDto<PostResponseDto> paginate(List<PostResponseDto> items, int page, int size) {
        int safePage = Math.max(0, page);
        int safeSize = Math.min(MAX_PAGE_SIZE, Math.max(1, size));
        long totalElements = items.size();
        int totalPages = totalElements == 0 ? 0 : (int) Math.ceil((double) totalElements / safeSize);
        int fromIndex = safePage * safeSize;
        List<PostResponseDto> content = fromIndex >= items.size()
                ? List.of()
                : items.subList(fromIndex, Math.min(fromIndex + safeSize, items.size()));
        return new PagedResponseDto<>(content, safePage, safeSize, totalElements, totalPages);
    }

    @Override
    public List<PostResponseDto> getAllPosts() {
        return getAllPosts("new");
    }

    @Override
    public List<PostResponseDto> getAllPosts(String sort) {
        return postRepositoryPort.findAll().stream()
                .sorted(postComparator(sort))
                .map(this::mapToResponseDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<PostResponseDto> searchPosts(String query) {
        return postRepositoryPort.searchPosts(query).stream()
                .map(this::mapToResponseDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<PostResponseDto> searchByTag(String tag) {
        return postRepositoryPort.searchByTag(tag).stream()
                .map(this::mapToResponseDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<PostResponseDto> searchByAuthor(String username) {
        return postRepositoryPort.searchByAuthor(username).stream()
                .map(this::mapToResponseDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<PostResponseDto> searchByContent(String content) {
        return postRepositoryPort.searchByContent(content).stream()
                .map(this::mapToResponseDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<PostResponseDto> getFeed(List<String> followingIds) {
        return getFeed(followingIds, "new");
    }

    @Override
    public List<PostResponseDto> getFeed(List<String> followingIds, String sort) {
        return postRepositoryPort.findByAuthorIdIn(followingIds).stream()
                .sorted(postComparator(sort))
                .map(this::mapToResponseDto)
                .collect(Collectors.toList());
    }

    private java.util.Comparator<Post> postComparator(String sort) {
        String mode = sort == null ? "new" : sort.toLowerCase();
        java.util.Comparator<Post> byNewest = (p1, p2) -> {
            if (p1.getCreatedAt() == null && p2.getCreatedAt() == null) return 0;
            if (p1.getCreatedAt() == null) return 1;
            if (p2.getCreatedAt() == null) return -1;
            return p2.getCreatedAt().compareTo(p1.getCreatedAt());
        };

        if ("top".equals(mode)) {
            return java.util.Comparator
                    .comparingInt((Post p) -> p.getVoteCount() != null ? p.getVoteCount() : 0)
                    .reversed()
                    .thenComparing(byNewest);
        }
        if ("hot".equals(mode)) {
            return java.util.Comparator
                    .comparingDouble(this::hotScore)
                    .reversed()
                    .thenComparing(byNewest);
        }
        return byNewest;
    }

    private double hotScore(Post post) {
        int score = post.getVoteCount() != null ? post.getVoteCount() : 0;
        double order = Math.log10(Math.max(Math.abs(score), 1));
        int sign = Integer.compare(score, 0);
        long seconds = post.getCreatedAt() != null
                ? post.getCreatedAt().toEpochSecond(java.time.ZoneOffset.UTC)
                : 0L;
        return order + (sign * (seconds / 45000.0));
    }

    @Override
    public PostResponseDto updatePost(String id, PostCreateDto postRequest, String currentUsername) {
        Post post = postRepositoryPort.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Post no encontrado"));

        if (!post.getAuthorUsername().equals(currentUsername)) {
            throw new ForbiddenException("No tenés permiso para editar este post");
        }

        if (postRequest.getTitle() != null) {
            post.setTitle(postRequest.getTitle());
        }
        post.setContent(postRequest.getContent());
        post.setTags(postRequest.getTags());

        Post updatedPost = postRepositoryPort.save(post);
        return mapToResponseDto(updatedPost);
    }

    @Override
    public void deletePost(String postId, String username) {
        Post post = postRepositoryPort.findById(postId)
                .orElseThrow(() -> new ResourceNotFoundException("Post no encontrado"));

        if (!post.getAuthorUsername().equals(username) && !isModeratorOrAdmin(username)) {
            throw new ForbiddenException("No tienes permiso para borrar este post");
        }

        voteRepositoryPort.deleteAllByTargetIdAndTargetType(postId, "post");
        commentRepositoryPort.deleteAllByPostId(postId);
        postRepositoryPort.deleteById(postId);
    }

    private boolean isModeratorOrAdmin(String username) {
        return userRepositoryPort.findByUsername(username)
                .map(u -> u.getRole() == Role.MODERATOR || u.getRole() == Role.ADMIN)
                .orElse(false);
    }

    @Override
    public void anonymizeUserPosts(String oldUsername, String newUsername) {
        List<Post> posts = postRepositoryPort.findByAuthorUsername(oldUsername);
        for (Post post : posts) {
            post.setAuthorUsername(newUsername);
        }
        postRepositoryPort.saveAll(posts);
    }

    @Override
    public List<PostResponseDto> getPostsByIds(List<String> ids) {
        return postRepositoryPort.findByIdIn(ids).stream()
                .map(this::mapToResponseDto)
                .collect(Collectors.toList());
    }

    @Override
    public Post incrementSavedCount(String postId) {
        Post post = postRepositoryPort.findById(postId)
                .orElseThrow(() -> new ResourceNotFoundException("Post no encontrado"));
        post.setSavedCount((post.getSavedCount() != null ? post.getSavedCount() : 0) + 1);
        return postRepositoryPort.save(post);
    }

    @Override
    public Post decrementSavedCount(String postId) {
        Post post = postRepositoryPort.findById(postId)
                .orElseThrow(() -> new ResourceNotFoundException("Post no encontrado"));
        if (post.getSavedCount() != null && post.getSavedCount() > 0) {
            post.setSavedCount(post.getSavedCount() - 1);
        }
        return postRepositoryPort.save(post);
    }

    private PostResponseDto mapToResponseDto(Post post) {
        String authorDisplayName = null;
        if (post.getAuthorId() != null) {
            var author = userRepositoryPort.findById(post.getAuthorId()).orElse(null);
            if (author != null) {
                authorDisplayName = author.getDisplayName();
            }
        }

        String content = post.getContent() != null ? post.getContent() : "";
        String title = resolveTitle(post.getTitle(), content);

        return new PostResponseDto(
                post.getId(),
                content,
                post.getAuthorUsername() != null ? post.getAuthorUsername() : "Unknown",
                post.getAuthorId() != null ? post.getAuthorId() : "",
                post.getTags() != null ? post.getTags() : List.of(),
                post.getVoteCount() != null ? post.getVoteCount() : 0,
                post.getCommentCount() != null ? post.getCommentCount() : 0,
                post.getCreatedAt() != null ? post.getCreatedAt() : LocalDateTime.now(),
                post.getSavedCount() != null ? post.getSavedCount() : 0,
                authorDisplayName,
                title
        );
    }

    private String resolveTitle(String title, String content) {
        if (title != null && !title.isBlank()) {
            return title;
        }
        if (content == null || content.isBlank()) {
            return "";
        }
        String trimmed = content.trim();
        return trimmed.length() <= 80 ? trimmed : trimmed.substring(0, 80) + "...";
    }
}
