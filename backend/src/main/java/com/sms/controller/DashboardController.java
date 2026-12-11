package com.sms.controller;

import com.sms.dto.CourseDistribution;
import com.sms.dto.DashboardStatsResponse;
import com.sms.dto.EnrollmentPoint;
import com.sms.service.DashboardService;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/stats")
    public DashboardStatsResponse getStats() {
        return dashboardService.getStats();
    }

    @GetMapping("/enrollment")
    public List<EnrollmentPoint> getEnrollmentTrend() {
        return dashboardService.getEnrollmentTrend();
    }

    @GetMapping("/course-distribution")
    public List<CourseDistribution> getCourseDistribution() {
        return dashboardService.getCourseDistribution();
    }
}
