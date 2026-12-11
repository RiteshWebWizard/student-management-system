package com.sms.dto;

import com.sms.entity.Activity;
import com.sms.entity.ActivityType;
import java.time.LocalDateTime;

public record ActivityResponse(
        Long id,
        ActivityType type,
        String message,
        String performedBy,
        LocalDateTime createdAt
) {
    public static ActivityResponse from(Activity activity) {
        return new ActivityResponse(
                activity.getId(),
                activity.getType(),
                activity.getMessage(),
                activity.getPerformedBy(),
                activity.getCreatedAt());
    }
}
