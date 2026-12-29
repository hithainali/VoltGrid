
package com.voltgrid.controller;

import com.voltgrid.dto.MaintenanceRequest;
import com.voltgrid.dto.MaintenanceResponse;
import com.voltgrid.service.MaintenanceService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/maintenance")
public class MaintenanceController {

    private final MaintenanceService maintenanceService;

    public MaintenanceController(
            MaintenanceService maintenanceService) {
        this.maintenanceService = maintenanceService;
    }

    // Create maintenance record
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public MaintenanceResponse createMaintenanceRecord(
            @Valid @RequestBody MaintenanceRequest request) {

        return maintenanceService.createMaintenanceRecord(request);
    }

    // Start maintenance
    @PatchMapping("/{id}/start")
    public MaintenanceResponse startMaintenance(
            @PathVariable Long id) {

        return maintenanceService.startMaintenance(id);
    }

    // Complete maintenance
    @PatchMapping("/{id}/complete")
    public MaintenanceResponse completeMaintenance(
            @PathVariable Long id) {

        return maintenanceService.completeMaintenance(id);
    }

    // Get all maintenance records
    @GetMapping
    public List<MaintenanceResponse> getAllMaintenanceRecords() {

        return maintenanceService.getAllMaintenanceRecords();
    }

    // Get maintenance record by ID
    @GetMapping("/{id}")
    public MaintenanceResponse getMaintenanceRecord(
            @PathVariable Long id) {

        return maintenanceService.getMaintenanceRecord(id);
    }

    // Get maintenance history for a vehicle
    @GetMapping("/vehicle/{vehicleId}")
    public List<MaintenanceResponse> getVehicleMaintenanceHistory(
            @PathVariable Long vehicleId) {

        return maintenanceService.getVehicleMaintenanceHistory(vehicleId);
    }
}
