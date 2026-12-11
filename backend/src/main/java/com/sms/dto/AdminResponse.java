package com.sms.dto;

import com.sms.entity.AdminUser;

public record AdminResponse(Long id, String username, String fullName, String role) {

    public static AdminResponse from(AdminUser user) {
        return new AdminResponse(user.getId(), user.getUsername(), user.getFullName(), user.getRole());
    }
}
