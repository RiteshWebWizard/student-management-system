package com.sms.dto;

import java.util.List;

public record DashboardStatsResponse(
        long totalStudents,
        long activeStudents,
        long totalCourses,
        long activeCourses,
        long graduatedStudents,
        long newStudentsThisMonth,
        List<StudentResponse> recentStudents,
        List<ActivityResponse> recentActivity
) {
}
