package com.voidforum.infrastructure.persistence.entity;

import com.voidforum.domain.model.NotificationType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "notifications")
public class NotificationDocument {
    @Id
    private String id;

    @Indexed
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
