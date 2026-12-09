package com.voidforum.domain.service;

import com.voidforum.domain.model.Notification;
import com.voidforum.domain.model.NotificationType;
import com.voidforum.domain.model.User;
import com.voidforum.domain.port.in.NotificationUseCase;
import com.voidforum.domain.port.out.NotificationRepositoryPort;
import com.voidforum.domain.port.out.UserRepositoryPort;
import com.voidforum.dto.NotificationResponseDto;
import com.voidforum.exception.ForbiddenException;
import com.voidforum.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationServiceImpl implements NotificationUseCase {

    private final NotificationRepositoryPort notificationRepositoryPort;
    private final UserRepositoryPort userRepositoryPort;

    @Override
    public void createNotification(String recipientUsername, String actorUsername, NotificationType type,
                                   String targetId, String targetType, String message) {
        if (recipientUsername == null || recipientUsername.equals(actorUsername)) {
            return;
        }

        User recipient = userRepositoryPort.findByUsername(recipientUsername).orElse(null);
        if (recipient == null || !isNotificationEnabled(recipient, type)) {
            return;
        }

        Notification notification = Notification.builder()
                .recipientUsername(recipientUsername)
                .actorUsername(actorUsername)
                .type(type)
                .targetId(targetId)
                .targetType(targetType)
                .message(message)
                .read(false)
                .createdAt(LocalDateTime.now())
                .build();

        notificationRepositoryPort.save(notification);
    }

    @Override
    public List<NotificationResponseDto> getMyNotifications(String username) {
        return notificationRepositoryPort.findByRecipientUsernameOrderByCreatedAtDesc(username)
                .stream()
                .map(this::toDto)
                .toList();
    }

    @Override
    public NotificationResponseDto markAsRead(String notificationId, String username) {
        Notification notification = notificationRepositoryPort.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Notificación no encontrada"));

        if (!notification.getRecipientUsername().equals(username)) {
            throw new ForbiddenException("No tienes permiso para modificar esta notificación");
        }

        notification.setRead(true);
        return toDto(notificationRepositoryPort.save(notification));
    }

    @Override
    public void markAllAsRead(String username) {
        List<Notification> notifications = notificationRepositoryPort.findByRecipientUsernameOrderByCreatedAtDesc(username);
        for (Notification notification : notifications) {
            if (!notification.isRead()) {
                notification.setRead(true);
                notificationRepositoryPort.save(notification);
            }
        }
    }

    private boolean isNotificationEnabled(User user, NotificationType type) {
        return switch (type) {
            case LIKE -> user.isNotifyLikes();
            case COMMENT -> user.isNotifyComments();
            case MENTION -> user.isNotifyMentions();
        };
    }

    private NotificationResponseDto toDto(Notification notification) {
        return new NotificationResponseDto(
                notification.getId(),
                notification.getRecipientUsername(),
                notification.getActorUsername(),
                notification.getType(),
                notification.getTargetId(),
                notification.getTargetType(),
                notification.getMessage(),
                notification.isRead(),
                notification.getCreatedAt()
        );
    }
}
