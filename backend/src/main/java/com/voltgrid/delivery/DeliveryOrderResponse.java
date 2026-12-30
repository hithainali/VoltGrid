package com.voltgrid.delivery;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record DeliveryOrderResponse(
    Long id,
    String orderNumber,
    String customerName,
    String customerContact,
    String deliveryAddress,
    LocalDateTime createdAt,
    LocalDate requestedDeliveryDate,
    String assignedVehicle,
    DeliveryStatus status,
    List<ItemResponse> items,
    int itemCount,
    BigDecimal totalAmount
) {
    public record ItemResponse(
        String itemName,
        int quantity,
        BigDecimal unitPrice
    ) {}
}
