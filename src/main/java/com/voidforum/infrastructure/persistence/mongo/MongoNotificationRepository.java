package com.voidforum.infrastructure.persistence.mongo;

import com.voidforum.infrastructure.persistence.entity.NotificationDocument;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface MongoNotificationRepository extends MongoRepository<NotificationDocument, String> {
    List<NotificationDocument> findByRecipientUsernameOrderByCreatedAtDesc(String recipientUsername);
}
