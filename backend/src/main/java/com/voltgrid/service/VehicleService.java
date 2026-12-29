
package com.voltgrid.service;

import com.voltgrid.dto.VehicleRequest;
import com.voltgrid.dto.VehicleResponse;
import com.voltgrid.exception.DuplicateVehicleCodeException;
import com.voltgrid.exception.InvalidVehicleStatusTransitionException;
import com.voltgrid.exception.VehicleNotFoundException;
import com.voltgrid.repository.VehicleRepository;
import com.voltgrid.vehicle.Vehicle;
import com.voltgrid.vehicle.VehicleStatus;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class VehicleService {

    private final VehicleRepository vehicleRepository;

    public VehicleService(VehicleRepository vehicleRepository) {
        this.vehicleRepository = vehicleRepository;
    }

    public VehicleResponse registerVehicle(VehicleRequest request) {

        if (vehicleRepository.existsByVehicleCode(request.vehicleCode())) {
            throw new DuplicateVehicleCodeException("Vehicle code already exists");
        }

        Vehicle vehicle = new Vehicle();
        vehicle.setVehicleCode(request.vehicleCode());
        vehicle.setModel(request.model());
        vehicle.setBatteryLevel(request.batteryLevel());
        vehicle.setStatus(request.status());
        vehicle.setLocation(request.location());

        Vehicle savedVehicle = vehicleRepository.save(vehicle);

        return toResponse(savedVehicle);
    }

    public List<VehicleResponse> getAllVehicles() {
        return vehicleRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public List<VehicleResponse> getVehiclesByStatus(VehicleStatus status) {
        return vehicleRepository.findByStatus(status)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public List<VehicleResponse> getVehiclesWithLowBattery(int threshold) {

        if (threshold < 0 || threshold > 100) {
            throw new IllegalArgumentException(
                    "Battery threshold must be between 0 and 100");
        }

        return vehicleRepository.findByBatteryLevelLessThan(threshold)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public VehicleResponse getVehicleById(Long id) {
        Vehicle vehicle = vehicleRepository.findById(id)
                .orElseThrow(() ->
                        new VehicleNotFoundException("Vehicle not found"));

        return toResponse(vehicle);
    }

    public VehicleResponse updateBatteryLevel(Long id, int batteryLevel) {

        if (batteryLevel < 0 || batteryLevel > 100) {
            throw new IllegalArgumentException(
                    "Battery level must be between 0 and 100");
        }

        Vehicle vehicle = vehicleRepository.findById(id)
                .orElseThrow(() ->
                        new VehicleNotFoundException("Vehicle not found"));

        vehicle.setBatteryLevel(batteryLevel);

        return toResponse(vehicleRepository.save(vehicle));
    }

    public VehicleResponse updateVehicleStatus(Long id, VehicleStatus newStatus) {

        Vehicle vehicle = vehicleRepository.findById(id)
                .orElseThrow(() ->
                        new VehicleNotFoundException("Vehicle not found"));

        VehicleStatus currentStatus = vehicle.getStatus();

        boolean validTransition = switch (currentStatus) {
            case AVAILABLE -> true;
            case IN_USE -> newStatus == VehicleStatus.AVAILABLE
                    || newStatus == VehicleStatus.MAINTENANCE;
            case CHARGING -> newStatus == VehicleStatus.AVAILABLE
                    || newStatus == VehicleStatus.MAINTENANCE
                    || newStatus == VehicleStatus.OFFLINE;
            case MAINTENANCE -> newStatus == VehicleStatus.AVAILABLE
                    || newStatus == VehicleStatus.OFFLINE;
            case OFFLINE -> newStatus == VehicleStatus.AVAILABLE
                    || newStatus == VehicleStatus.MAINTENANCE;
        };

        if (!validTransition) {
            throw new InvalidVehicleStatusTransitionException(
                    "Cannot change vehicle status from "
                            + currentStatus + " to " + newStatus
            );
        }

        if (newStatus == VehicleStatus.IN_USE
                && vehicle.getBatteryLevel() < 20) {
            throw new InvalidVehicleStatusTransitionException(
                    "Vehicle battery is too low for operation"
            );
        }

        vehicle.setStatus(newStatus);

        return toResponse(vehicleRepository.save(vehicle));
    }

    public void deleteVehicle(Long id) {

        if (!vehicleRepository.existsById(id)) {
            throw new VehicleNotFoundException("Vehicle not found");
        }

        vehicleRepository.deleteById(id);
    }

    private VehicleResponse toResponse(Vehicle vehicle) {
        return new VehicleResponse(
                vehicle.getId(),
                vehicle.getVehicleCode(),
                vehicle.getModel(),
                vehicle.getBatteryLevel(),
                vehicle.getStatus(),
                vehicle.getLocation()
        );
    }
}
