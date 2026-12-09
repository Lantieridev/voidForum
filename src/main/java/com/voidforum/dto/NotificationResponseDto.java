package com.voidforum.dto;

import com.voidforum.domain.model.NotificationType;

import java.time.LocalDateTime;

public record NotificationResponseDto(
        String id,
        String recipientUsername,
        String actorUsername,
        NotificationType type,
        String targetId,
        String targetType,
        String message,
        boolean read,
        LocalDateTime createdAt
) {}
