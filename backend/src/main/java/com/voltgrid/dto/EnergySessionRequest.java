package com.voltgrid.dto;

import jakarta.validation.constraints.NotNull;

public record EnergySessionRequest(
        @NotNull Long vehicleId
) {}