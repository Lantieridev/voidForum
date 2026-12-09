package com.voidforum.domain.port.out;

import com.voidforum.domain.model.Notification;

import java.util.List;
import java.util.Optional;

public interface NotificationRepositoryPort {
    Notification save(Notification notification);
    List<Notification> findByRecipientUsernameOrderByCreatedAtDesc(String recipientUsername);
    Optional<Notification> findById(String id);
}
