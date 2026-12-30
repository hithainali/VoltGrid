
package com.voltgrid.repository;

import com.voltgrid.energy.EnergySession;
import com.voltgrid.energy.EnergySessionStatus;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface EnergySessionRepository
        extends JpaRepository<EnergySession, Long> {

    boolean existsByVehicleIdAndStatus(
            Long vehicleId,
            EnergySessionStatus status
    );

    List<EnergySession> findByVehicleIdOrderByStartedAtDesc(
            Long vehicleId
    );

    List<EnergySession> findByStartedAtBetweenOrderByStartedAtAsc(
            LocalDateTime start,
            LocalDateTime end
    );

    List<EnergySession> findByStatusAndCompletedAtBetweenOrderByCompletedAtAsc(
            EnergySessionStatus status,
            LocalDateTime start,
            LocalDateTime end
    );
}
