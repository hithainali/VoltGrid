
package com.voltgrid.repository;

import com.voltgrid.maintenance.MaintenanceRecord;
import com.voltgrid.maintenance.MaintenanceStatus;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Collection;

public interface MaintenanceRepository
        extends JpaRepository<MaintenanceRecord, Long> {

    List<MaintenanceRecord> findByVehicleId(Long vehicleId);

    List<MaintenanceRecord> findByStatus(MaintenanceStatus status);

    List<MaintenanceRecord> findByVehicleIdOrderByReportedAtDesc(
            Long vehicleId);

    boolean existsByVehicleIdAndStatusIn(
            Long vehicleId,
            Collection<MaintenanceStatus> statuses);
}
