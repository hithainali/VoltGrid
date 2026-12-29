
package com.voltgrid.service;

import com.voltgrid.dto.InventoryRequest;
import com.voltgrid.dto.InventoryResponse;
import com.voltgrid.inventory.InventoryItem;
import com.voltgrid.repository.InventoryRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class InventoryService {

    private final InventoryRepository inventoryRepository;

    public InventoryService(InventoryRepository inventoryRepository) {
        this.inventoryRepository = inventoryRepository;
    }

    @Transactional
    public InventoryResponse createInventoryItem(InventoryRequest request) {

        if (inventoryRepository.existsBySku(request.sku())) {
            throw new IllegalArgumentException(
                    "Inventory item with this SKU already exists");
        }

        InventoryItem item = new InventoryItem();

        item.setSku(request.sku());
        item.setName(request.name());
        item.setDescription(request.description());
        item.setQuantityOnHand(request.quantityOnHand());
        item.setQuantityReserved(0);
        item.setReorderLevel(request.reorderLevel());
        item.setWarehouseLocation(request.warehouseLocation());
        item.setActive(true);

        return toResponse(inventoryRepository.save(item));
    }

    @Transactional(readOnly = true)
    public List<InventoryResponse> getAllInventoryItems() {

        return inventoryRepository.findByActiveTrue()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public InventoryResponse getInventoryItem(Long id) {

        return toResponse(findItem(id));
    }

    @Transactional
    public InventoryResponse updateStock(Long id, int quantity) {

        if (quantity < 0) {
            throw new IllegalArgumentException(
                    "Stock quantity cannot be negative");
        }

        InventoryItem item = findItem(id);

        if (quantity < item.getQuantityReserved()) {
            throw new IllegalArgumentException(
                    "Stock cannot be lower than the reserved quantity");
        }

        item.setQuantityOnHand(quantity);

        return toResponse(inventoryRepository.save(item));
    }

    @Transactional
    public InventoryResponse reserveStock(Long id, int quantity) {

        if (quantity <= 0) {
            throw new IllegalArgumentException(
                    "Reservation quantity must be greater than zero");
        }

        InventoryItem item = findItem(id);

        if (item.getAvailableQuantity() < quantity) {
            throw new IllegalArgumentException(
                    "Insufficient available stock");
        }

        item.setQuantityReserved(
                item.getQuantityReserved() + quantity);

        return toResponse(inventoryRepository.save(item));
    }

    @Transactional
    public InventoryResponse releaseReservedStock(Long id, int quantity) {

        if (quantity <= 0) {
            throw new IllegalArgumentException(
                    "Release quantity must be greater than zero");
        }

        InventoryItem item = findItem(id);

        if (item.getQuantityReserved() < quantity) {
            throw new IllegalArgumentException(
                    "Cannot release more stock than is reserved");
        }

        item.setQuantityReserved(
                item.getQuantityReserved() - quantity);

        return toResponse(inventoryRepository.save(item));
    }

    @Transactional(readOnly = true)
    public List<InventoryResponse> getLowStockItems() {

        return inventoryRepository.findByActiveTrue()
                .stream()
                .filter(InventoryItem::isLowStock)
                .map(this::toResponse)
                .toList();
    }

    private InventoryItem findItem(Long id) {

        return inventoryRepository.findById(id)
                .filter(InventoryItem::isActive)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Active inventory item not found"));
    }

    private InventoryResponse toResponse(InventoryItem item) {

        return new InventoryResponse(
                item.getId(),
                item.getSku(),
                item.getName(),
                item.getDescription(),
                item.getQuantityOnHand(),
                item.getQuantityReserved(),
                item.getAvailableQuantity(),
                item.getReorderLevel(),
                item.getWarehouseLocation(),
                item.isLowStock(),
                item.isActive()
        );
    }
}
