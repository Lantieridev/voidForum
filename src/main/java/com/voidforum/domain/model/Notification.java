package com.voidforum.domain.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Notification {
    private String id;
    private String recipientUsername;
    private String actorUsername;
    private NotificationType type;
    private String targetId;
    private String targetType;
    private String message;

    @Builder.Default
    private boolean read = false;

    private LocalDateTime createdAt;
}
