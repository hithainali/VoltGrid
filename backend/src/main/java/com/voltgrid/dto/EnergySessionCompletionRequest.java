package com.voltgrid.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record EnergySessionCompletionRequest(

        @NotNull
        @DecimalMin("0.001")
        @Digits(integer = 7, fraction = 3)
        BigDecimal energyConsumedKwh

) {}