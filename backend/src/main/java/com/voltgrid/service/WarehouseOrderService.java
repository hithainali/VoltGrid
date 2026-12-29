
package com.voltgrid.service;

import com.voltgrid.dto.OrderItemRequest;
import com.voltgrid.dto.OrderItemResponse;
import com.voltgrid.dto.WarehouseOrderRequest;
import com.voltgrid.dto.WarehouseOrderResponse;
import com.voltgrid.inventory.InventoryItem;
import com.voltgrid.orders.OrderItem;
import com.voltgrid.orders.OrderStatus;
import com.voltgrid.orders.WarehouseOrder;
import com.voltgrid.repository.InventoryRepository;
import com.voltgrid.repository.WarehouseOrderRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class WarehouseOrderService {

    private final WarehouseOrderRepository orderRepository;
    private final InventoryRepository inventoryRepository;

    public WarehouseOrderService(
            WarehouseOrderRepository orderRepository,
            InventoryRepository inventoryRepository
    ) {
        this.orderRepository = orderRepository;
        this.inventoryRepository = inventoryRepository;
    }

    @Transactional
    public WarehouseOrderResponse createOrder(WarehouseOrderRequest request) {

        if (orderRepository.existsByOrderNumber(request.orderNumber())) {
            throw new IllegalArgumentException(
                    "Order number already exists: " + request.orderNumber()
            );
        }

        Set<Long> inventoryIds = new HashSet<>();

        for (OrderItemRequest itemRequest : request.items()) {
            if (!inventoryIds.add(itemRequest.inventoryItemId())) {
                throw new IllegalArgumentException(
                        "Duplicate inventory item in order: "
                                + itemRequest.inventoryItemId()
                );
            }
        }

        List<Long> sortedIds = request.items()
                .stream()
                .map(OrderItemRequest::inventoryItemId)
                .sorted()
                .toList();

        Map<Long, InventoryItem> lockedItems = new HashMap<>();

        for (Long inventoryId : sortedIds) {
            InventoryItem item = inventoryRepository
                    .findActiveByIdForUpdate(inventoryId)
                    .orElseThrow(() -> new IllegalArgumentException(
                            "Active inventory item not found: " + inventoryId
                    ));

            lockedItems.put(inventoryId, item);
        }

        // Validate all requested quantities first.
        for (OrderItemRequest itemRequest : request.items()) {

            InventoryItem item = lockedItems.get(
                    itemRequest.inventoryItemId()
            );

            int available = item.getQuantityOnHand()
                    - item.getQuantityReserved();

            if (available < itemRequest.quantity()) {
                throw new IllegalArgumentException(
                        "Insufficient stock for SKU " + item.getSku()
                                + ". Available: " + available
                );
            }
        }

        WarehouseOrder order = new WarehouseOrder();
        order.setOrderNumber(request.orderNumber());
        order.setStatus(OrderStatus.ALLOCATED);
        order.setCreatedAt(LocalDateTime.now());

        for (OrderItemRequest itemRequest : request.items()) {

            InventoryItem item = lockedItems.get(
                    itemRequest.inventoryItemId()
            );

            item.setQuantityReserved(
                    item.getQuantityReserved() + itemRequest.quantity()
            );

            OrderItem orderItem = new OrderItem();
            orderItem.setInventoryItem(item);
            orderItem.setQuantity(itemRequest.quantity());

            order.addItem(orderItem);
        }

        WarehouseOrder savedOrder = orderRepository.save(order);

        return toResponse(savedOrder);
    }

    @Transactional
    public WarehouseOrderResponse startPicking(Long orderId) {

        WarehouseOrder order = findOrder(orderId);

        if (order.getStatus() != OrderStatus.ALLOCATED) {
            throw new IllegalArgumentException(
                    "Only ALLOCATED orders can enter PICKING status."
            );
        }

        order.setStatus(OrderStatus.PICKING);

        return toResponse(order);
    }

    @Transactional
    public WarehouseOrderResponse markReadyForDispatch(Long orderId) {

        WarehouseOrder order = findOrder(orderId);

        if (order.getStatus() != OrderStatus.PICKING) {
            throw new IllegalArgumentException(
                    "Only PICKING orders can become READY_FOR_DISPATCH."
            );
        }

        order.setStatus(OrderStatus.READY_FOR_DISPATCH);

        return toResponse(order);
    }

    @Transactional
    public WarehouseOrderResponse dispatchOrder(Long orderId) {

        WarehouseOrder order = findOrder(orderId);

        if (order.getStatus() != OrderStatus.READY_FOR_DISPATCH) {
            throw new IllegalArgumentException(
                    "Only READY_FOR_DISPATCH orders can be dispatched."
            );
        }

        Map<Long, InventoryItem> lockedItems =
                lockOrderInventoryItems(order);

        // Validate all inventory before changing any quantities.
        for (OrderItem orderItem : order.getItems()) {

            InventoryItem item = lockedItems.get(
                    orderItem.getInventoryItem().getId()
            );

            int quantity = orderItem.getQuantity();

            if (item.getQuantityOnHand() < quantity
                    || item.getQuantityReserved() < quantity) {
                throw new IllegalStateException(
                        "Inventory inconsistency for SKU: " + item.getSku()
                );
            }
        }

        // Dispatch: reduce physical stock and reserved stock.
        for (OrderItem orderItem : order.getItems()) {

            InventoryItem item = lockedItems.get(
                    orderItem.getInventoryItem().getId()
            );

            int quantity = orderItem.getQuantity();

            item.setQuantityOnHand(
                    item.getQuantityOnHand() - quantity
            );

            item.setQuantityReserved(
                    item.getQuantityReserved() - quantity
            );
        }

        order.setStatus(OrderStatus.DISPATCHED);

        return toResponse(order);
    }

    @Transactional
    public WarehouseOrderResponse cancelOrder(Long orderId) {

        WarehouseOrder order = findOrder(orderId);

        if (order.getStatus() != OrderStatus.ALLOCATED
                && order.getStatus() != OrderStatus.PICKING
                && order.getStatus() != OrderStatus.READY_FOR_DISPATCH) {

            throw new IllegalArgumentException(
                    "This order cannot be cancelled in its current status."
            );
        }

        Map<Long, InventoryItem> lockedItems =
                lockOrderInventoryItems(order);

        // Validate reservations first.
        for (OrderItem orderItem : order.getItems()) {

            InventoryItem item = lockedItems.get(
                    orderItem.getInventoryItem().getId()
            );

            if (item.getQuantityReserved() < orderItem.getQuantity()) {
                throw new IllegalStateException(
                        "Insufficient reserved quantity for SKU: "
                                + item.getSku()
                );
            }
        }

        // Release reservations without changing physical stock.
        for (OrderItem orderItem : order.getItems()) {

            InventoryItem item = lockedItems.get(
                    orderItem.getInventoryItem().getId()
            );

            item.setQuantityReserved(
                    item.getQuantityReserved() - orderItem.getQuantity()
            );
        }

        order.setStatus(OrderStatus.CANCELLED);

        return toResponse(order);
    }

    private Map<Long, InventoryItem> lockOrderInventoryItems(
            WarehouseOrder order
    ) {

        List<Long> sortedIds = order.getItems()
                .stream()
                .map(item -> item.getInventoryItem().getId())
                .distinct()
                .sorted()
                .toList();

        Map<Long, InventoryItem> lockedItems = new HashMap<>();

        for (Long inventoryId : sortedIds) {

            InventoryItem item = inventoryRepository
                    .findActiveByIdForUpdate(inventoryId)
                    .orElseThrow(() -> new IllegalArgumentException(
                            "Active inventory item not found: " + inventoryId
                    ));

            lockedItems.put(inventoryId, item);
        }

        return lockedItems;
    }

    @Transactional(readOnly = true)
    public List<WarehouseOrderResponse> getAllOrders() {

        return orderRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public WarehouseOrderResponse getOrderById(Long id) {

        return toResponse(findOrder(id));
    }

    private WarehouseOrder findOrder(Long id) {

        return orderRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException(
                        "Order not found with ID: " + id
                ));
    }

    private WarehouseOrderResponse toResponse(WarehouseOrder order) {

        List<OrderItemResponse> itemResponses = order.getItems()
                .stream()
                .map(item -> new OrderItemResponse(
                        item.getInventoryItem().getId(),
                        item.getInventoryItem().getSku(),
                        item.getInventoryItem().getName(),
                        item.getQuantity()
                ))
                .toList();

        return new WarehouseOrderResponse(
                order.getId(),
                order.getOrderNumber(),
                order.getStatus(),
                order.getCreatedAt(),
                itemResponses
        );
    }
}
