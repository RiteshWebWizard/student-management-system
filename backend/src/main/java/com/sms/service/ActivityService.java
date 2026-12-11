package com.sms.service;

import com.sms.dto.ActivityResponse;
import com.sms.entity.Activity;
import com.sms.entity.ActivityType;
import com.sms.repository.ActivityRepository;
import java.util.List;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ActivityService {

    private final ActivityRepository activityRepository;

    public ActivityService(ActivityRepository activityRepository) {
        this.activityRepository = activityRepository;
    }

    @Transactional
    public void log(ActivityType type, String message) {
        Activity activity = new Activity();
        activity.setType(type);
        activity.setMessage(message.length() > 255 ? message.substring(0, 252) + "..." : message);
        activity.setPerformedBy(currentUsername());
        activityRepository.save(activity);
    }

    @Transactional(readOnly = true)
    public List<ActivityResponse> recent(int limit) {
        return activityRepository.findTop8ByOrderByCreatedAtDesc().stream()
                .limit(Math.max(0, limit))
                .map(ActivityResponse::from)
                .toList();
    }

    private String currentUsername() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            return "system";
        }
        return authentication.getName();
    }
}
