package com.voltgrid.dto;

import com.voltgrid.energy.EnergySessionStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record EnergySessionResponse(
        Long id,
        Long vehicleId,
        String vehicleCode,
        String vehicleModel,
        LocalDateTime startedAt,
        LocalDateTime completedAt,
        BigDecimal energyConsumedKwh,
        EnergySessionStatus status
) {}