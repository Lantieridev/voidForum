package com.voidforum.domain.port.in;

import com.voidforum.domain.model.Post;
import com.voidforum.dto.PagedResponseDto;
import com.voidforum.dto.PostCreateDto;
import com.voidforum.dto.PostResponseDto;

import java.util.List;

public interface PostUseCase {
    PostResponseDto createPost(PostCreateDto request, String username);
    List<PostResponseDto> getAllPosts();
    List<PostResponseDto> getAllPosts(String sort);
    PagedResponseDto<PostResponseDto> getAllPosts(String sort, int page, int size);
    List<PostResponseDto> searchPosts(String query);
    PagedResponseDto<PostResponseDto> searchPosts(String query, int page, int size);
    List<PostResponseDto> searchByTag(String tag);
    PagedResponseDto<PostResponseDto> searchByTag(String tag, int page, int size);
    List<PostResponseDto> searchByAuthor(String username);
    PagedResponseDto<PostResponseDto> searchByAuthor(String username, int page, int size);
    List<PostResponseDto> searchByContent(String content);
    PagedResponseDto<PostResponseDto> searchByContent(String content, int page, int size);
    List<PostResponseDto> getFeed(List<String> followingIds);
    List<PostResponseDto> getFeed(List<String> followingIds, String sort);
    PagedResponseDto<PostResponseDto> getFeed(List<String> followingIds, String sort, int page, int size);
    PostResponseDto updatePost(String id, PostCreateDto postRequest, String currentUsername);
    void deletePost(String postId, String username);
    void anonymizeUserPosts(String oldUsername, String newUsername);
    List<PostResponseDto> getPostsByIds(List<String> ids);
    Post incrementSavedCount(String postId);
    Post decrementSavedCount(String postId);
}
