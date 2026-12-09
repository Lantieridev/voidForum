package com.voidforum.service;

import com.voidforum.domain.model.Notification;
import com.voidforum.domain.model.NotificationType;
import com.voidforum.domain.model.User;
import com.voidforum.domain.port.out.NotificationRepositoryPort;
import com.voidforum.domain.port.out.UserRepositoryPort;
import com.voidforum.domain.service.NotificationServiceImpl;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class NotificationServiceTest {

    @Mock
    private NotificationRepositoryPort notificationRepositoryPort;

    @Mock
    private UserRepositoryPort userRepositoryPort;

    @InjectMocks
    private NotificationServiceImpl notificationService;

    @Test
    void createNotification_savesNotification_whenFlagEnabledAndDifferentActor() {
        User recipient = User.builder().username("alice").notifyComments(true).build();
        when(userRepositoryPort.findByUsername("alice")).thenReturn(Optional.of(recipient));
        when(notificationRepositoryPort.save(any())).thenAnswer(inv -> inv.getArgument(0));

        notificationService.createNotification("alice", "bob", NotificationType.COMMENT, "post-1", "post", "bob commented on your post");

        verify(notificationRepositoryPort).save(any(Notification.class));
    }

    @Test
    void createNotification_skips_whenFlagDisabled() {
        User recipient = User.builder().username("alice").notifyLikes(false).build();
        when(userRepositoryPort.findByUsername("alice")).thenReturn(Optional.of(recipient));

        notificationService.createNotification("alice", "bob", NotificationType.LIKE, "post-1", "post", "bob liked your post");

        verify(notificationRepositoryPort, never()).save(any());
    }

    @Test
    void createNotification_skips_whenActorIsRecipient() {
        notificationService.createNotification("alice", "alice", NotificationType.COMMENT, "post-1", "post", "self");

        verify(notificationRepositoryPort, never()).save(any());
        verifyNoInteractions(userRepositoryPort);
    }
}
