package com.voltgrid.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record EnergyDailySummary(
        LocalDate date,
        BigDecimal energyConsumedKwh
) {}