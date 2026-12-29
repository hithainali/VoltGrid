
package com.voltgrid.dto;

public record InventoryResponse(
        Long id,
        String sku,
        String name,
        String description,
        int quantityOnHand,
        int quantityReserved,
        int availableQuantity,
        int reorderLevel,
        String warehouseLocation,
        boolean lowStock,
        boolean active
) {}
