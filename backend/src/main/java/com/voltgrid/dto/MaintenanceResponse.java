package com.voltgrid.dto;

import com.voltgrid.maintenance.MaintenancePriority;
import com.voltgrid.maintenance.MaintenanceStatus;

import java.time.LocalDateTime;

public record MaintenanceResponse(
        Long id,
        Long vehicleId,
        String vehicleCode,
        String reason,
        MaintenancePriority priority,
        MaintenanceStatus status,
        LocalDateTime reportedAt,
        LocalDateTime scheduledAt,
        LocalDateTime startedAt,
        LocalDateTime completedAt
) {}