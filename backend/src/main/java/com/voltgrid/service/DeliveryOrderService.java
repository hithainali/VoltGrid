package com.voltgrid.service;

import com.voltgrid.delivery.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class DeliveryOrderService {

    private final DeliveryOrderRepository repository;

    public DeliveryOrderService(DeliveryOrderRepository repository) {
        this.repository = repository;
    }

    public List<DeliveryOrderResponse> getAllOrders() {
        return repository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public DeliveryOrderResponse getOrderById(Long id) {
        DeliveryOrder order = repository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Delivery order not found: " + id));

        return toResponse(order);
    }

    @Transactional
    public DeliveryOrderResponse createOrder(DeliveryOrderRequest request) {
        validateRequest(request);

        DeliveryOrder order = new DeliveryOrder();

        order.setOrderNumber(
                "DEL-" + UUID.randomUUID()
                        .toString().substring(0, 8).toUpperCase()
        );

        order.setCustomerName(request.customerName().trim());
        order.setCustomerContact(request.customerContact());
        order.setDeliveryAddress(request.deliveryAddress().trim());
        order.setCreatedAt(LocalDateTime.now());
        order.setRequestedDeliveryDate(request.requestedDeliveryDate());
        order.setStatus(DeliveryStatus.PENDING);

        List<DeliveryOrderItem> items = request.items().stream()
                .map(item -> {
                    DeliveryOrderItem orderItem = new DeliveryOrderItem();
                    orderItem.setItemName(item.itemName().trim());
                    orderItem.setQuantity(item.quantity());
                    orderItem.setUnitPrice(item.unitPrice());
                    return orderItem;
                })
                .toList();

        order.setItems(items);

        return toResponse(repository.save(order));
    }

    private void validateRequest(DeliveryOrderRequest request) {
        if (request == null
                || request.customerName() == null
                || request.customerName().isBlank()
                || request.deliveryAddress() == null
                || request.deliveryAddress().isBlank()
                || request.items() == null
                || request.items().isEmpty()) {
            throw new IllegalArgumentException(
                    "Customer name, delivery address and at least one item are required."
            );
        }

        for (DeliveryOrderRequest.ItemRequest item : request.items()) {
            if (item == null
                    || item.itemName() == null
                    || item.itemName().isBlank()
                    || item.quantity() <= 0
                    || item.unitPrice() == null
                    || item.unitPrice().compareTo(BigDecimal.ZERO) < 0) {
                throw new IllegalArgumentException(
                        "Each item must have a name, positive quantity and non-negative unit price."
                );
            }
        }
    }

    private DeliveryOrderResponse toResponse(DeliveryOrder order) {
        List<DeliveryOrderResponse.ItemResponse> items =
                order.getItems().stream()
                        .map(item -> new DeliveryOrderResponse.ItemResponse(
                                item.getItemName(),
                                item.getQuantity(),
                                item.getUnitPrice()
                        ))
                        .toList();

        int itemCount = items.stream()
                .mapToInt(DeliveryOrderResponse.ItemResponse::quantity)
                .sum();

        BigDecimal totalAmount = items.stream()
                .map(item -> item.unitPrice()
                        .multiply(BigDecimal.valueOf(item.quantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new DeliveryOrderResponse(
                order.getId(),
                order.getOrderNumber(),
                order.getCustomerName(),
                order.getCustomerContact(),
                order.getDeliveryAddress(),
                order.getCreatedAt(),
                order.getRequestedDeliveryDate(),
                order.getAssignedVehicle(),
                order.getStatus(),
                items,
                itemCount,
                totalAmount
        );
    }
}