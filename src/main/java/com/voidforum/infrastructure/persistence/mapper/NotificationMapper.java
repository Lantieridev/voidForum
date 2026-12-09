package com.voidforum.infrastructure.persistence.mapper;

import com.voidforum.domain.model.Notification;
import com.voidforum.infrastructure.persistence.entity.NotificationDocument;

public class NotificationMapper {

    public static Notification toDomain(NotificationDocument entity) {
        if (entity == null) return null;
        return Notification.builder()
                .id(entity.getId())
                .recipientUsername(entity.getRecipientUsername())
                .actorUsername(entity.getActorUsername())
                .type(entity.getType())
                .targetId(entity.getTargetId())
                .targetType(entity.getTargetType())
                .message(entity.getMessage())
                .read(entity.isRead())
                .createdAt(entity.getCreatedAt())
                .build();
    }

    public static NotificationDocument toEntity(Notification domain) {
        if (domain == null) return null;
        return NotificationDocument.builder()
                .id(domain.getId())
                .recipientUsername(domain.getRecipientUsername())
                .actorUsername(domain.getActorUsername())
                .type(domain.getType())
                .targetId(domain.getTargetId())
                .targetType(domain.getTargetType())
                .message(domain.getMessage())
                .read(domain.isRead())
                .createdAt(domain.getCreatedAt())
                .build();
    }
}
