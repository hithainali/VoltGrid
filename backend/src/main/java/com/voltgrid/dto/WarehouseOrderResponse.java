package com.voltgrid.dto;

import com.voltgrid.orders.OrderStatus;
import java.time.LocalDateTime;
import java.util.List;

public record WarehouseOrderResponse(
        Long id,
        String orderNumber,
        OrderStatus status,
        LocalDateTime createdAt,
        List<OrderItemResponse> items
) {}