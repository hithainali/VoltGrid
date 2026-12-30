
package com.voltgrid.dto;

import com.voltgrid.maintenance.MaintenancePriority;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

public record MaintenanceRequest(

        @NotNull
        Long vehicleId,

        @NotBlank
        String reason,

        @NotNull
        MaintenancePriority priority,

        LocalDateTime scheduledAt

) {}
