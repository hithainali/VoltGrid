
package com.voltgrid.controller;

import com.voltgrid.dto.VehicleRequest;
import com.voltgrid.dto.VehicleResponse;
import com.voltgrid.service.VehicleService;
import com.voltgrid.vehicle.VehicleStatus;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/vehicles")
public class VehicleController {

    private final VehicleService vehicleService;

    public VehicleController(VehicleService vehicleService) {
        this.vehicleService = vehicleService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public VehicleResponse registerVehicle(
            @Valid @RequestBody VehicleRequest request) {
        return vehicleService.registerVehicle(request);
    }

    @GetMapping
    public List<VehicleResponse> getAllVehicles() {
        return vehicleService.getAllVehicles();
    }

    @GetMapping("/{id}")
    public VehicleResponse getVehicleById(@PathVariable Long id) {
        return vehicleService.getVehicleById(id);
    }

    @GetMapping("/status/{status}")
    public List<VehicleResponse> getVehiclesByStatus(
            @PathVariable VehicleStatus status) {
        return vehicleService.getVehiclesByStatus(status);
    }

    @GetMapping("/low-battery")
    public List<VehicleResponse> getVehiclesWithLowBattery(
            @RequestParam(defaultValue = "20") int threshold) {
        return vehicleService.getVehiclesWithLowBattery(threshold);
    }

    @PatchMapping("/{id}/battery")
    public VehicleResponse updateBatteryLevel(
            @PathVariable Long id,
            @RequestParam int batteryLevel) {
        return vehicleService.updateBatteryLevel(id, batteryLevel);
    }

    @PatchMapping("/{id}/status")
    public VehicleResponse updateVehicleStatus(
            @PathVariable Long id,
            @RequestParam VehicleStatus status) {
        return vehicleService.updateVehicleStatus(id, status);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteVehicle(@PathVariable Long id) {
        vehicleService.deleteVehicle(id);
    }
}
