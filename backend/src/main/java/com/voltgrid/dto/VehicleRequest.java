
package com.voltgrid.dto;

import com.voltgrid.vehicle.VehicleStatus;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record VehicleRequest(

        @NotBlank
        String vehicleCode,

        @NotBlank
        String model,

        @NotNull
        @Min(0)
        @Max(100)
        Integer batteryLevel,

        @NotNull
        VehicleStatus status,

        @NotBlank
        String location

) {}
