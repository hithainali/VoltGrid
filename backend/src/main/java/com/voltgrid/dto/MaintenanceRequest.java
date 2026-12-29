
package com.voltgrid.dto;

import com.voltgrid.maintenance.MaintenancePriority;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record MaintenanceRequest(

        @NotNull
        Long vehicleId,

        @NotBlank
        String reason,

        @NotNull
        MaintenancePriority priority

) {}
