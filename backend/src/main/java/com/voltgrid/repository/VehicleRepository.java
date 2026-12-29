
package com.voltgrid.repository;

import com.voltgrid.vehicle.Vehicle;
import com.voltgrid.vehicle.VehicleStatus;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface VehicleRepository extends JpaRepository<Vehicle, Long> {

    Optional<Vehicle> findByVehicleCode(String vehicleCode);

    boolean existsByVehicleCode(String vehicleCode);

    List<Vehicle> findByStatus(VehicleStatus status);

    List<Vehicle> findByBatteryLevelLessThan(int batteryLevel);
}
