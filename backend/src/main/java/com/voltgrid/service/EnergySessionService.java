package com.voltgrid.service;

import com.voltgrid.dto.EnergySessionCompletionRequest;
import com.voltgrid.dto.EnergySessionRequest;
import com.voltgrid.dto.EnergySessionResponse;
import com.voltgrid.energy.EnergySession;
import com.voltgrid.energy.EnergySessionStatus;
import com.voltgrid.exception.VehicleNotFoundException;
import com.voltgrid.repository.EnergySessionRepository;
import com.voltgrid.repository.VehicleRepository;
import com.voltgrid.vehicle.Vehicle;
import com.voltgrid.vehicle.VehicleStatus;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import com.voltgrid.dto.EnergyDailySummary;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Map;
import java.util.TreeMap;

@Service
public class EnergySessionService {

    private final EnergySessionRepository energySessionRepository;
    private final VehicleRepository vehicleRepository;

    public EnergySessionService(
            EnergySessionRepository energySessionRepository,
            VehicleRepository vehicleRepository) {

        this.energySessionRepository = energySessionRepository;
        this.vehicleRepository = vehicleRepository;
    }

    @Transactional
    public EnergySessionResponse startSession(EnergySessionRequest request) {

        Vehicle vehicle = vehicleRepository.findById(request.vehicleId())
                .orElseThrow(() ->
                        new VehicleNotFoundException("Vehicle not found"));

        if (vehicle.getStatus() != VehicleStatus.AVAILABLE) {
            throw new IllegalArgumentException(
                    "Only available vehicles can start a charging session");
        }

        boolean hasActiveSession =
                energySessionRepository.existsByVehicleIdAndStatus(
                        vehicle.getId(),
                        EnergySessionStatus.IN_PROGRESS
                );

        if (hasActiveSession) {
            throw new IllegalArgumentException(
                    "Vehicle already has an active charging session");
        }

        EnergySession session = new EnergySession();

        session.setVehicle(vehicle);
        session.setStartedAt(LocalDateTime.now());
        session.setStatus(EnergySessionStatus.IN_PROGRESS);

        vehicle.setStatus(VehicleStatus.CHARGING);

        vehicleRepository.save(vehicle);

        return toResponse(energySessionRepository.save(session));
    }

    @Transactional
    public EnergySessionResponse completeSession(
            Long sessionId,
            EnergySessionCompletionRequest request) {

        EnergySession session = energySessionRepository.findById(sessionId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Energy session not found"));

        if (session.getStatus() != EnergySessionStatus.IN_PROGRESS) {
            throw new IllegalArgumentException(
                    "Only in-progress sessions can be completed");
        }

        Vehicle vehicle = session.getVehicle();

        session.setEnergyConsumedKwh(request.energyConsumedKwh());
        session.setCompletedAt(LocalDateTime.now());
        session.setStatus(EnergySessionStatus.COMPLETED);

        if (vehicle.getStatus() == VehicleStatus.CHARGING) {
            vehicle.setStatus(VehicleStatus.AVAILABLE);
            vehicleRepository.save(vehicle);
        }

        return toResponse(energySessionRepository.save(session));
    }

    @Transactional
    public EnergySessionResponse cancelSession(Long sessionId) {

        EnergySession session = energySessionRepository.findById(sessionId)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Energy session not found"));

        if (session.getStatus() != EnergySessionStatus.IN_PROGRESS) {
            throw new IllegalArgumentException(
                    "Only in-progress sessions can be cancelled");
        }

        Vehicle vehicle = session.getVehicle();

        session.setCompletedAt(LocalDateTime.now());
        session.setStatus(EnergySessionStatus.CANCELLED);

        if (vehicle.getStatus() == VehicleStatus.CHARGING) {
            vehicle.setStatus(VehicleStatus.AVAILABLE);
            vehicleRepository.save(vehicle);
        }

        return toResponse(energySessionRepository.save(session));
    }

    @Transactional(readOnly = true)
    public List<EnergySessionResponse> getAllSessions() {

        return energySessionRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<EnergySessionResponse> getVehicleSessions(Long vehicleId) {

        if (!vehicleRepository.existsById(vehicleId)) {
            throw new VehicleNotFoundException("Vehicle not found");
        }

        return energySessionRepository
                .findByVehicleIdOrderByStartedAtDesc(vehicleId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<EnergyDailySummary> getDailyEnergySummary(int days) {

        if (days != 7 && days != 30 && days != 90) {
            throw new IllegalArgumentException(
                    "Period must be 7, 30, or 90 days");
        }

        LocalDate endDate = LocalDate.now();
        LocalDate startDate = endDate.minusDays(days - 1);

        Map<LocalDate, BigDecimal> dailyTotals = new TreeMap<>();

        for (int i = 0; i < days; i++) {
            dailyTotals.put(
                startDate.plusDays(i),
                BigDecimal.ZERO
            );
        }

        List<EnergySession> sessions = energySessionRepository
                    .findByStatusAndCompletedAtBetweenOrderByCompletedAtAsc(
                            EnergySessionStatus.COMPLETED,
                            startDate.atStartOfDay(),
                            endDate.atTime(LocalTime.MAX)
                    );

        for (EnergySession session : sessions) {
            LocalDate date = session.getCompletedAt().toLocalDate();

            dailyTotals.merge(
                date,
                session.getEnergyConsumedKwh(),
                BigDecimal::add
            );
        }

        return dailyTotals.entrySet()
            .stream()
            .map(entry -> new EnergyDailySummary(
                    entry.getKey(),
                    entry.getValue()
            ))
            .toList();
    }

    private EnergySessionResponse toResponse(EnergySession session) {

        Vehicle vehicle = session.getVehicle();

        return new EnergySessionResponse(
                session.getId(),
                vehicle.getId(),
                vehicle.getVehicleCode(),
                vehicle.getModel(),
                session.getStartedAt(),
                session.getCompletedAt(),
                session.getEnergyConsumedKwh(),
                session.getStatus()
        );
    }
}