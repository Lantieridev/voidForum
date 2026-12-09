package com.voidforum.controller;

import com.voidforum.domain.port.in.PostUseCase;
import com.voidforum.domain.port.in.UserUseCase;
import com.voidforum.dto.PagedResponseDto;
import com.voidforum.dto.PostCreateDto;
import com.voidforum.dto.PostResponseDto;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.Collections;
import java.util.List;

@RestController
@RequestMapping("/api/posts")
@RequiredArgsConstructor
public class PostController {

    private final PostUseCase postUseCase;
    private final UserUseCase userUseCase;

    @PostMapping
    public ResponseEntity<PostResponseDto> createPost(@RequestBody PostCreateDto request) {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return ResponseEntity.status(201).body(postUseCase.createPost(request, username));
    }

    @GetMapping
    public ResponseEntity<PagedResponseDto<PostResponseDto>> getAllPosts(
            @RequestParam(defaultValue = "new") String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(postUseCase.getAllPosts(sort, page, size));
    }

    @GetMapping("/search")
    public ResponseEntity<PagedResponseDto<PostResponseDto>> searchPosts(
            @RequestParam String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(postUseCase.searchPosts(q, page, size));
    }

    @GetMapping("/search/by-tag")
    public ResponseEntity<PagedResponseDto<PostResponseDto>> searchByTag(
            @RequestParam String tag,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(postUseCase.searchByTag(tag, page, size));
    }

    @GetMapping("/search/by-author")
    public ResponseEntity<PagedResponseDto<PostResponseDto>> searchByAuthor(
            @RequestParam String username,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(postUseCase.searchByAuthor(username, page, size));
    }

    @GetMapping("/search/by-content")
    public ResponseEntity<PagedResponseDto<PostResponseDto>> searchByContent(
            @RequestParam String content,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(postUseCase.searchByContent(content, page, size));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePost(@PathVariable String id) {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        postUseCase.deletePost(id, username);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}")
    public ResponseEntity<PostResponseDto> updatePost(
            @PathVariable String id,
            @RequestBody PostCreateDto postRequest,
            Principal principal) {
        return ResponseEntity.ok(postUseCase.updatePost(id, postRequest, principal.getName()));
    }

    @GetMapping("/feed")
    public ResponseEntity<PagedResponseDto<PostResponseDto>> getFeed(
            @RequestParam(defaultValue = "new") String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        List<String> followingIds = userUseCase.getFollowingIds(username);
        if (followingIds == null || followingIds.isEmpty()) {
            return ResponseEntity.ok(new PagedResponseDto<>(Collections.emptyList(), Math.max(0, page), Math.min(50, Math.max(1, size)), 0, 0));
        }
        return ResponseEntity.ok(postUseCase.getFeed(followingIds, sort, page, size));
    }
}