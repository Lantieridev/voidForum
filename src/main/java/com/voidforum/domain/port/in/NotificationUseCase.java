package com.voidforum.domain.port.in;

import com.voidforum.domain.model.NotificationType;
import com.voidforum.dto.NotificationResponseDto;

import java.util.List;

public interface NotificationUseCase {
    void createNotification(String recipientUsername, String actorUsername, NotificationType type, String targetId, String targetType, String message);
    List<NotificationResponseDto> getMyNotifications(String username);
    NotificationResponseDto markAsRead(String notificationId, String username);
    void markAllAsRead(String username);
}
