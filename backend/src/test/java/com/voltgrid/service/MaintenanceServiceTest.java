
package com.voltgrid.service;

import com.voltgrid.dto.MaintenanceRequest;
import com.voltgrid.dto.MaintenanceResponse;
import com.voltgrid.exception.ActiveMaintenanceExistsException;
import com.voltgrid.exception.InvalidVehicleStatusTransitionException;
import com.voltgrid.maintenance.MaintenanceRecord;
import com.voltgrid.maintenance.MaintenancePriority;
import com.voltgrid.maintenance.MaintenanceStatus;
import com.voltgrid.repository.MaintenanceRepository;
import com.voltgrid.repository.VehicleRepository;
import com.voltgrid.vehicle.Vehicle;
import com.voltgrid.vehicle.VehicleStatus;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class MaintenanceServiceTest {

    @Mock
    private MaintenanceRepository maintenanceRepository;

    @Mock
    private VehicleRepository vehicleRepository;

    private MaintenanceService maintenanceService;

    @BeforeEach
    void setUp() {
        maintenanceService = new MaintenanceService(
                maintenanceRepository,
                vehicleRepository
        );
    }

    @Test
    void shouldCreateMaintenanceRecord() {

        Vehicle vehicle = mock(Vehicle.class);

        when(vehicleRepository.findById(1L))
                .thenReturn(Optional.of(vehicle));

        when(vehicle.getId()).thenReturn(1L);
        when(vehicle.getVehicleCode()).thenReturn("EV-001");

        when(maintenanceRepository
                .existsByVehicleIdAndStatusIn(eq(1L), anyList()))
                .thenReturn(false);

        when(maintenanceRepository.save(any(MaintenanceRecord.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        MaintenanceRequest request = new MaintenanceRequest(
                1L,
                "Battery overheating",
                MaintenancePriority.HIGH,
                null
        );

        MaintenanceResponse response =
                maintenanceService.createMaintenanceRecord(request);

        assertEquals(1L, response.vehicleId());
        assertEquals("EV-001", response.vehicleCode());
        assertEquals("Battery overheating", response.reason());
        assertEquals(MaintenancePriority.HIGH, response.priority());
        assertEquals(MaintenanceStatus.SCHEDULED, response.status());
        assertNotNull(response.reportedAt());

        verify(maintenanceRepository).save(any(MaintenanceRecord.class));
    }

    @Test
    void shouldRejectMaintenanceForVehicleWithActiveRecord() {

        Vehicle vehicle = mock(Vehicle.class);

        when(vehicleRepository.findById(1L))
                .thenReturn(Optional.of(vehicle));

        when(vehicle.getId()).thenReturn(1L);

        when(maintenanceRepository
                .existsByVehicleIdAndStatusIn(eq(1L), anyList()))
                .thenReturn(true);

        MaintenanceRequest request = new MaintenanceRequest(
                1L,
                "Battery overheating",
                MaintenancePriority.HIGH,
                null
        );

        assertThrows(
                ActiveMaintenanceExistsException.class,
                () -> maintenanceService.createMaintenanceRecord(request)
        );

        verify(maintenanceRepository, never())
                .save(any(MaintenanceRecord.class));
    }

    @Test
    void shouldStartScheduledMaintenance() {

        MaintenanceRecord record = new MaintenanceRecord();
        Vehicle vehicle = mock(Vehicle.class);

        record.setVehicle(vehicle);
        record.setStatus(MaintenanceStatus.SCHEDULED);

        when(vehicle.getId()).thenReturn(1L);
        when(vehicle.getVehicleCode()).thenReturn("EV-001");
        when(vehicle.getStatus()).thenReturn(VehicleStatus.AVAILABLE);

        when(maintenanceRepository.findById(1L))
                .thenReturn(Optional.of(record));

        when(maintenanceRepository.save(any(MaintenanceRecord.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        MaintenanceResponse response =
                maintenanceService.startMaintenance(1L);

        assertEquals(MaintenanceStatus.IN_PROGRESS, response.status());
        assertNotNull(response.startedAt());

        verify(vehicle).setStatus(VehicleStatus.MAINTENANCE);
        verify(vehicleRepository).save(vehicle);
    }

    @Test
    void shouldRejectStartingMaintenanceWhenVehicleIsInUse() {

        MaintenanceRecord record = new MaintenanceRecord();
        Vehicle vehicle = mock(Vehicle.class);

        record.setVehicle(vehicle);
        record.setStatus(MaintenanceStatus.SCHEDULED);

        when(vehicle.getStatus()).thenReturn(VehicleStatus.IN_USE);

        when(maintenanceRepository.findById(1L))
                .thenReturn(Optional.of(record));

        assertThrows(
                InvalidVehicleStatusTransitionException.class,
                () -> maintenanceService.startMaintenance(1L)
        );

        verify(maintenanceRepository, never())
                .save(any(MaintenanceRecord.class));

        verify(vehicleRepository, never()).save(any(Vehicle.class));
    }

    @Test
    void shouldCompleteMaintenance() {

        MaintenanceRecord record = new MaintenanceRecord();
        Vehicle vehicle = mock(Vehicle.class);

        record.setVehicle(vehicle);
        record.setStatus(MaintenanceStatus.IN_PROGRESS);

        when(vehicle.getId()).thenReturn(1L);
        when(vehicle.getVehicleCode()).thenReturn("EV-001");
        when(vehicle.getStatus()).thenReturn(VehicleStatus.MAINTENANCE);

        when(maintenanceRepository.findById(1L))
                .thenReturn(Optional.of(record));

        when(maintenanceRepository.save(any(MaintenanceRecord.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        MaintenanceResponse response =
                maintenanceService.completeMaintenance(1L);

        assertEquals(MaintenanceStatus.COMPLETED, response.status());
        assertNotNull(response.completedAt());

        verify(vehicle).setStatus(VehicleStatus.AVAILABLE);
        verify(vehicleRepository).save(vehicle);
    }

    @Test
    void shouldRejectCompletingMaintenanceWhenVehicleIsNotInMaintenance() {

        MaintenanceRecord record = new MaintenanceRecord();
        Vehicle vehicle = mock(Vehicle.class);

        record.setVehicle(vehicle);
        record.setStatus(MaintenanceStatus.IN_PROGRESS);

        when(vehicle.getStatus()).thenReturn(VehicleStatus.AVAILABLE);

        when(maintenanceRepository.findById(1L))
                .thenReturn(Optional.of(record));

        assertThrows(
                InvalidVehicleStatusTransitionException.class,
                () -> maintenanceService.completeMaintenance(1L)
        );

        verify(maintenanceRepository, never())
                .save(any(MaintenanceRecord.class));

        verify(vehicleRepository, never()).save(any(Vehicle.class));
    }

    @Test
    void shouldReturnAllMaintenanceRecords() {

        when(maintenanceRepository.findAll())
                .thenReturn(List.of());

        List<MaintenanceResponse> responses =
                maintenanceService.getAllMaintenanceRecords();

        assertTrue(responses.isEmpty());

        verify(maintenanceRepository).findAll();
    }
}
