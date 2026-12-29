
package com.voltgrid.controller;

import com.voltgrid.dto.InventoryRequest;
import com.voltgrid.dto.InventoryResponse;
import com.voltgrid.service.InventoryService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/inventory")
public class InventoryController {

    private final InventoryService inventoryService;

    public InventoryController(InventoryService inventoryService) {
        this.inventoryService = inventoryService;
    }

    // Create inventory item
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public InventoryResponse createInventoryItem(
            @Valid @RequestBody InventoryRequest request) {

        return inventoryService.createInventoryItem(request);
    }

    // Get all active inventory items
    @GetMapping
    public List<InventoryResponse> getAllInventoryItems() {

        return inventoryService.getAllInventoryItems();
    }

    // Get inventory item by ID
    @GetMapping("/{id}")
    public InventoryResponse getInventoryItem(
            @PathVariable Long id) {

        return inventoryService.getInventoryItem(id);
    }

    // Update physical stock quantity
    @PatchMapping("/{id}/stock")
    public InventoryResponse updateStock(
            @PathVariable Long id,
            @RequestParam int quantity) {

        return inventoryService.updateStock(id, quantity);
    }

    // Reserve stock
    @PatchMapping("/{id}/reserve")
    public InventoryResponse reserveStock(
            @PathVariable Long id,
            @RequestParam int quantity) {

        return inventoryService.reserveStock(id, quantity);
    }

    // Release reserved stock
    @PatchMapping("/{id}/release")
    public InventoryResponse releaseReservedStock(
            @PathVariable Long id,
            @RequestParam int quantity) {

        return inventoryService.releaseReservedStock(id, quantity);
    }

    // Get low-stock items
    @GetMapping("/low-stock")
    public List<InventoryResponse> getLowStockItems() {

        return inventoryService.getLowStockItems();
    }
}
