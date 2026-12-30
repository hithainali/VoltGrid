package com.voltgrid.delivery;

import java.time.LocalDate;
import java.math.BigDecimal;
import java.util.List;

public record DeliveryOrderRequest(
    String customerName,
    String customerContact,
    String deliveryAddress,
    LocalDate requestedDeliveryDate,
    List<ItemRequest> items
) {
    public record ItemRequest(
        String itemName,
        int quantity,
        BigDecimal unitPrice
    ) {}
}