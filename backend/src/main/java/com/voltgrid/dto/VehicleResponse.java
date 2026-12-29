
package com.voltgrid.dto;

import com.voltgrid.vehicle.VehicleStatus;

public record VehicleResponse(
        Long id,
        String vehicleCode,
        String model,
        int batteryLevel,
        VehicleStatus status,
        String location
) {}
