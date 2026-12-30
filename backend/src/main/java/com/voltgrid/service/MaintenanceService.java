
package com.voltgrid.service;

import com.voltgrid.dto.MaintenanceRequest;
import com.voltgrid.dto.MaintenanceResponse;
import com.voltgrid.exception.ActiveMaintenanceExistsException;
import com.voltgrid.exception.InvalidVehicleStatusTransitionException;
import com.voltgrid.exception.VehicleNotFoundException;
import com.voltgrid.maintenance.MaintenanceRecord;
import com.voltgrid.maintenance.MaintenanceStatus;
import com.voltgrid.repository.MaintenanceRepository;
import com.voltgrid.repository.VehicleRepository;
import com.voltgrid.vehicle.Vehicle;
import com.voltgrid.vehicle.VehicleStatus;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class MaintenanceService {

    private final MaintenanceRepository maintenanceRepository;
    private final VehicleRepository vehicleRepository;

    public MaintenanceService(
            MaintenanceRepository maintenanceRepository,
            VehicleRepository vehicleRepository) {

        this.maintenanceRepository = maintenanceRepository;
        this.vehicleRepository = vehicleRepository;
    }

    @Transactional
    public MaintenanceResponse createMaintenanceRecord(
            MaintenanceRequest request) {

        Vehicle vehicle = vehicleRepository.findById(request.vehicleId())
                .orElseThrow(() ->
                        new VehicleNotFoundException("Vehicle not found"));

        List<MaintenanceStatus> activeStatuses = List.of(
                MaintenanceStatus.SCHEDULED,
                MaintenanceStatus.IN_PROGRESS
        );

        boolean hasActiveMaintenance =
                maintenanceRepository.existsByVehicleIdAndStatusIn(
                        vehicle.getId(), activeStatuses);

        if (hasActiveMaintenance) {
            throw new ActiveMaintenanceExistsException(
                    "Vehicle already has an active maintenance record");
        }

        MaintenanceRecord record = new MaintenanceRecord();

        record.setVehicle(vehicle);
        record.setReason(request.reason());
        record.setPriority(request.priority());
        record.setStatus(MaintenanceStatus.SCHEDULED);
        record.setReportedAt(LocalDateTime.now());
        record.setScheduledAt(request.scheduledAt());

        MaintenanceRecord savedRecord =
                maintenanceRepository.save(record);

        return toResponse(savedRecord);
    }

    @Transactional
    public MaintenanceResponse startMaintenance(Long maintenanceId) {

        MaintenanceRecord record = maintenanceRepository.findById(maintenanceId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Maintenance record not found"));

        if (record.getStatus() != MaintenanceStatus.SCHEDULED) {
            throw new IllegalArgumentException(
                    "Only scheduled maintenance can be started");
        }

        Vehicle vehicle = record.getVehicle();

        if (vehicle.getStatus() == VehicleStatus.IN_USE) {
            throw new InvalidVehicleStatusTransitionException(
                    "Cannot start maintenance while vehicle is in use");
        }

        vehicle.setStatus(VehicleStatus.MAINTENANCE);

        record.setStatus(MaintenanceStatus.IN_PROGRESS);
        record.setStartedAt(LocalDateTime.now());

        vehicleRepository.save(vehicle);
        MaintenanceRecord savedRecord = maintenanceRepository.save(record);

        return toResponse(savedRecord);
    }

    @Transactional
    public MaintenanceResponse completeMaintenance(Long maintenanceId) {

        MaintenanceRecord record = maintenanceRepository.findById(maintenanceId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Maintenance record not found"));

        if (record.getStatus() != MaintenanceStatus.IN_PROGRESS) {
            throw new IllegalArgumentException(
                    "Only in-progress maintenance can be completed");
        }

        Vehicle vehicle = record.getVehicle();

        if (vehicle.getStatus() != VehicleStatus.MAINTENANCE) {
            throw new InvalidVehicleStatusTransitionException(
                    "Vehicle must be in MAINTENANCE status to complete maintenance");
        }

        record.setStatus(MaintenanceStatus.COMPLETED);
        record.setCompletedAt(LocalDateTime.now());

        vehicle.setStatus(VehicleStatus.AVAILABLE);

        vehicleRepository.save(vehicle);
        MaintenanceRecord savedRecord = maintenanceRepository.save(record);

        return toResponse(savedRecord);
    }

    @Transactional(readOnly = true)
    public List<MaintenanceResponse> getAllMaintenanceRecords() {

        return maintenanceRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public MaintenanceResponse getMaintenanceRecord(Long id) {

        MaintenanceRecord record = maintenanceRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Maintenance record not found"));

        return toResponse(record);
    }

    @Transactional(readOnly = true)
    public List<MaintenanceResponse> getVehicleMaintenanceHistory(
            Long vehicleId) {

        if (!vehicleRepository.existsById(vehicleId)) {
            throw new VehicleNotFoundException("Vehicle not found");
        }

        return maintenanceRepository
                .findByVehicleIdOrderByReportedAtDesc(vehicleId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private MaintenanceResponse toResponse(MaintenanceRecord record) {

        return new MaintenanceResponse(
                record.getId(),
                record.getVehicle().getId(),
                record.getVehicle().getVehicleCode(),
                record.getReason(),
                record.getPriority(),
                record.getStatus(),
                record.getReportedAt(),
                record.getScheduledAt(),
                record.getStartedAt(),
                record.getCompletedAt()
        );
    }
}
