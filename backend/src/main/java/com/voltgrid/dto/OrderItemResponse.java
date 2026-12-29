package com.voltgrid.dto;

public record OrderItemResponse(
        Long inventoryItemId,
        String sku,
        String name,
        Integer quantity
) {}