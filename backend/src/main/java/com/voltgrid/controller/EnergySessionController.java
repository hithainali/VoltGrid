package com.voltgrid.controller;

import com.voltgrid.dto.EnergySessionCompletionRequest;
import com.voltgrid.dto.EnergySessionRequest;
import com.voltgrid.dto.EnergySessionResponse;
import com.voltgrid.service.EnergySessionService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.List;

@RestController
@RequestMapping("/api/energy/sessions")
public class EnergySessionController {

    private final EnergySessionService energySessionService;

    public EnergySessionController(
            EnergySessionService energySessionService) {
        this.energySessionService = energySessionService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public EnergySessionResponse startSession(
            @Valid @RequestBody EnergySessionRequest request) {

        return energySessionService.startSession(request);
    }

    @PatchMapping("/{id}/complete")
    public EnergySessionResponse completeSession(
            @PathVariable Long id,
            @Valid @RequestBody EnergySessionCompletionRequest request) {

        return energySessionService.completeSession(id, request);
    }

    @PatchMapping("/{id}/cancel")
    public EnergySessionResponse cancelSession(
            @PathVariable Long id) {

        return energySessionService.cancelSession(id);
    }

    @GetMapping
    public List<EnergySessionResponse> getAllSessions() {

        return energySessionService.getAllSessions();
    }

    @GetMapping("/vehicle/{vehicleId}")
    public List<EnergySessionResponse> getVehicleSessions(
            @PathVariable Long vehicleId) {

        return energySessionService.getVehicleSessions(vehicleId);
    }

    @GetMapping("/analytics")
    public List<com.voltgrid.dto.EnergyDailySummary> getDailyEnergySummary(
            @RequestParam(defaultValue = "7") int days) {

        return energySessionService.getDailyEnergySummary(days);
    }
}