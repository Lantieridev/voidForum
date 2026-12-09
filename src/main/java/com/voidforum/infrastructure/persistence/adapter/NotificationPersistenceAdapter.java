package com.voidforum.infrastructure.persistence.adapter;

import com.voidforum.domain.model.Notification;
import com.voidforum.domain.port.out.NotificationRepositoryPort;
import com.voidforum.infrastructure.persistence.mapper.NotificationMapper;
import com.voidforum.infrastructure.persistence.mongo.MongoNotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;

@Component
@RequiredArgsConstructor
public class NotificationPersistenceAdapter implements NotificationRepositoryPort {

    private final MongoNotificationRepository mongoNotificationRepository;

    @Override
    public Notification save(Notification notification) {
        return NotificationMapper.toDomain(
                mongoNotificationRepository.save(NotificationMapper.toEntity(notification))
        );
    }

    @Override
    public List<Notification> findByRecipientUsernameOrderByCreatedAtDesc(String recipientUsername) {
        return mongoNotificationRepository.findByRecipientUsernameOrderByCreatedAtDesc(recipientUsername)
                .stream()
                .map(NotificationMapper::toDomain)
                .toList();
    }

    @Override
    public Optional<Notification> findById(String id) {
        return mongoNotificationRepository.findById(id).map(NotificationMapper::toDomain);
    }
}
