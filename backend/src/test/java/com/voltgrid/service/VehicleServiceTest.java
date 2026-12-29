
package com.voltgrid.service;

import com.voltgrid.dto.VehicleRequest;
import com.voltgrid.dto.VehicleResponse;
import com.voltgrid.exception.DuplicateVehicleCodeException;
import com.voltgrid.exception.VehicleNotFoundException;
import com.voltgrid.repository.VehicleRepository;
import com.voltgrid.vehicle.Vehicle;
import com.voltgrid.vehicle.VehicleStatus;
import com.voltgrid.exception.InvalidVehicleStatusTransitionException;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class VehicleServiceTest {

    @Mock
    private VehicleRepository vehicleRepository;

    @InjectMocks
    private VehicleService vehicleService;

    @Test
    void shouldRegisterVehicleSuccessfully() {

        VehicleRequest request = new VehicleRequest(
                "EV-TEST-01",
                "Tata Nexon EV",
                90,
                VehicleStatus.AVAILABLE,
                "Warehouse A"
        );

        when(vehicleRepository.existsByVehicleCode("EV-TEST-01"))
                .thenReturn(false);

        when(vehicleRepository.save(any(Vehicle.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        VehicleResponse response = vehicleService.registerVehicle(request);

        assertEquals("EV-TEST-01", response.vehicleCode());
        assertEquals("Tata Nexon EV", response.model());
        assertEquals(90, response.batteryLevel());
        assertEquals(VehicleStatus.AVAILABLE, response.status());
        assertEquals("Warehouse A", response.location());

        verify(vehicleRepository).save(any(Vehicle.class));
    }

    @Test
    void shouldRejectDuplicateVehicleCode() {

        VehicleRequest request = new VehicleRequest(
                "EV-TEST-01",
                "Tata Nexon EV",
                90,
                VehicleStatus.AVAILABLE,
                "Warehouse A"
        );

        when(vehicleRepository.existsByVehicleCode("EV-TEST-01"))
                .thenReturn(true);

        assertThrows(
                DuplicateVehicleCodeException.class,
                () -> vehicleService.registerVehicle(request)
        );

        verify(vehicleRepository, never()).save(any(Vehicle.class));
    }

    @Test
    void shouldThrowExceptionWhenVehicleDoesNotExist() {

        when(vehicleRepository.findById(999L))
                .thenReturn(Optional.empty());

        assertThrows(
                VehicleNotFoundException.class,
                () -> vehicleService.getVehicleById(999L)
        );
    }

    @Test
    void shouldRejectInvalidBatteryLevel() {

        assertThrows(
                IllegalArgumentException.class,
                () -> vehicleService.updateBatteryLevel(1L, 150)
        );

        verify(vehicleRepository, never()).findById(any());
    }

    @Test
    void shouldUpdateBatteryLevelSuccessfully() {

        Vehicle vehicle = new Vehicle();
        vehicle.setVehicleCode("EV-TEST-01");
        vehicle.setModel("Tata Nexon EV");
        vehicle.setBatteryLevel(85);
        vehicle.setStatus(VehicleStatus.AVAILABLE);
        vehicle.setLocation("Warehouse A");

        when(vehicleRepository.findById(1L))
                .thenReturn(Optional.of(vehicle));

        when(vehicleRepository.save(any(Vehicle.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        VehicleResponse response =
                vehicleService.updateBatteryLevel(1L, 60);

        assertEquals(60, response.batteryLevel());
        assertEquals("EV-TEST-01", response.vehicleCode());

        verify(vehicleRepository).save(vehicle);
    }

    @Test
    void shouldFilterVehiclesByStatus() {

        Vehicle vehicle = new Vehicle();
        vehicle.setVehicleCode("EV-TEST-02");
        vehicle.setModel("MG ZS EV");
        vehicle.setBatteryLevel(80);
        vehicle.setStatus(VehicleStatus.AVAILABLE);
        vehicle.setLocation("Warehouse B");

        when(vehicleRepository.findByStatus(VehicleStatus.AVAILABLE))
                .thenReturn(List.of(vehicle));

        List<VehicleResponse> response =
                vehicleService.getVehiclesByStatus(VehicleStatus.AVAILABLE);

        assertEquals(1, response.size());
        assertEquals(VehicleStatus.AVAILABLE, response.get(0).status());
        assertEquals("EV-TEST-02", response.get(0).vehicleCode());

        verify(vehicleRepository).findByStatus(VehicleStatus.AVAILABLE);
    }

    @Test
    void shouldFindVehiclesWithLowBattery() {

        Vehicle vehicle = new Vehicle();
        vehicle.setVehicleCode("EV-TEST-03");
        vehicle.setModel("Tata Tiago EV");
        vehicle.setBatteryLevel(15);
        vehicle.setStatus(VehicleStatus.AVAILABLE);
        vehicle.setLocation("Warehouse C");

        when(vehicleRepository.findByBatteryLevelLessThan(20))
                .thenReturn(List.of(vehicle));

        List<VehicleResponse> response =
                vehicleService.getVehiclesWithLowBattery(20);

        assertEquals(1, response.size());
        assertEquals(15, response.get(0).batteryLevel());
        assertEquals("EV-TEST-03", response.get(0).vehicleCode());

        verify(vehicleRepository).findByBatteryLevelLessThan(20);
    }

    @Test
    void shouldRejectInvalidBatteryThreshold() {

        assertThrows(
                IllegalArgumentException.class,
                () -> vehicleService.getVehiclesWithLowBattery(150)
        );

        verify(vehicleRepository, never())
                .findByBatteryLevelLessThan(anyInt());
    }


    @Test
    void shouldUpdateVehicleStatusSuccessfully() {
        Vehicle vehicle = new Vehicle();
        vehicle.setVehicleCode("EV-TEST-04");
        vehicle.setModel("Tata Nexon EV");
        vehicle.setBatteryLevel(80);
        vehicle.setStatus(VehicleStatus.AVAILABLE);
        vehicle.setLocation("Warehouse A");

        when(vehicleRepository.findById(1L))
                .thenReturn(Optional.of(vehicle));

        when(vehicleRepository.save(any(Vehicle.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        VehicleResponse response =
                vehicleService.updateVehicleStatus(1L, VehicleStatus.IN_USE);

        assertEquals(VehicleStatus.IN_USE, response.status());

        verify(vehicleRepository).save(vehicle);
    }

    @Test
    void shouldRejectInvalidStatusTransition() {
        Vehicle vehicle = new Vehicle();
        vehicle.setVehicleCode("EV-TEST-05");
        vehicle.setModel("MG ZS EV");
        vehicle.setBatteryLevel(80);
        vehicle.setStatus(VehicleStatus.IN_USE);
        vehicle.setLocation("Warehouse B");

        when(vehicleRepository.findById(1L))
                .thenReturn(Optional.of(vehicle));

        assertThrows(
                InvalidVehicleStatusTransitionException.class,
                () -> vehicleService.updateVehicleStatus(
                        1L, VehicleStatus.CHARGING)
        );

        verify(vehicleRepository, never()).save(any(Vehicle.class));
    }

    @Test
    void shouldRejectInUseStatusWhenBatteryIsBelow20Percent() {
        Vehicle vehicle = new Vehicle();
        vehicle.setVehicleCode("EV-TEST-06");
        vehicle.setModel("Tata Tiago EV");
        vehicle.setBatteryLevel(15);
        vehicle.setStatus(VehicleStatus.AVAILABLE);
        vehicle.setLocation("Warehouse C");

        when(vehicleRepository.findById(1L))
                .thenReturn(Optional.of(vehicle));

        assertThrows(
                InvalidVehicleStatusTransitionException.class,
                () -> vehicleService.updateVehicleStatus(
                        1L, VehicleStatus.IN_USE)
        );

        verify(vehicleRepository, never()).save(any(Vehicle.class));
    }

}
