
package com.voltgrid.service;

import com.voltgrid.dto.OrderItemRequest;
import com.voltgrid.dto.WarehouseOrderRequest;
import com.voltgrid.inventory.InventoryItem;
import com.voltgrid.orders.OrderItem;
import com.voltgrid.orders.OrderStatus;
import com.voltgrid.orders.WarehouseOrder;
import com.voltgrid.repository.InventoryRepository;
import com.voltgrid.repository.WarehouseOrderRepository;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class WarehouseOrderServiceTest {

    @Mock
    private WarehouseOrderRepository orderRepository;

    @Mock
    private InventoryRepository inventoryRepository;

    @InjectMocks
    private WarehouseOrderService orderService;

    private InventoryItem createInventoryItem() {
        InventoryItem item = new InventoryItem();

        ReflectionTestUtils.setField(item, "id", 1L);

        item.setSku("BAT-001");
        item.setName("EV Battery Module");
        item.setQuantityOnHand(100);
        item.setQuantityReserved(20);
        item.setReorderLevel(20);
        item.setWarehouseLocation("Warehouse A");
        item.setActive(true);

        return item;
    }

    private WarehouseOrder createOrder(
            OrderStatus status,
            InventoryItem item,
            int quantity
    ) {
        WarehouseOrder order = new WarehouseOrder();

        order.setOrderNumber("VG-ORD-TEST");
        order.setStatus(status);
        order.setCreatedAt(LocalDateTime.now());

        OrderItem orderItem = new OrderItem();
        orderItem.setInventoryItem(item);
        orderItem.setQuantity(quantity);

        order.addItem(orderItem);

        return order;
    }

    @Test
    void createOrderSuccessfullyAndReserveStock() {

        InventoryItem item = createInventoryItem();

        WarehouseOrderRequest request = new WarehouseOrderRequest(
                "VG-ORD-TEST-001",
                List.of(new OrderItemRequest(1L, 10))
        );

        when(orderRepository.existsByOrderNumber("VG-ORD-TEST-001"))
                .thenReturn(false);

        when(inventoryRepository.findActiveByIdForUpdate(1L))
                .thenReturn(Optional.of(item));

        when(orderRepository.save(any(WarehouseOrder.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        var response = orderService.createOrder(request);

        assertEquals("VG-ORD-TEST-001", response.orderNumber());
        assertEquals(OrderStatus.ALLOCATED, response.status());
        assertEquals(1, response.items().size());

        assertEquals(30, item.getQuantityReserved());
        assertEquals(100, item.getQuantityOnHand());

        verify(orderRepository).save(any(WarehouseOrder.class));
    }

    @Test
    void rejectDuplicateOrderNumber() {

        WarehouseOrderRequest request = new WarehouseOrderRequest(
                "VG-ORD-TEST-001",
                List.of(new OrderItemRequest(1L, 10))
        );

        when(orderRepository.existsByOrderNumber("VG-ORD-TEST-001"))
                .thenReturn(true);

        assertThrows(
                IllegalArgumentException.class,
                () -> orderService.createOrder(request)
        );

        verify(inventoryRepository, never())
                .findActiveByIdForUpdate(any());

        verify(orderRepository, never()).save(any());
    }

    @Test
    void rejectDuplicateInventoryItemsInOrder() {

        WarehouseOrderRequest request = new WarehouseOrderRequest(
                "VG-ORD-TEST-002",
                List.of(
                        new OrderItemRequest(1L, 5),
                        new OrderItemRequest(1L, 10)
                )
        );

        when(orderRepository.existsByOrderNumber("VG-ORD-TEST-002"))
                .thenReturn(false);

        assertThrows(
                IllegalArgumentException.class,
                () -> orderService.createOrder(request)
        );

        verify(inventoryRepository, never())
                .findActiveByIdForUpdate(any());

        verify(orderRepository, never()).save(any());
    }

    @Test
    void rejectOrderWhenStockIsInsufficient() {

        InventoryItem item = createInventoryItem();

        WarehouseOrderRequest request = new WarehouseOrderRequest(
                "VG-ORD-TEST-003",
                List.of(new OrderItemRequest(1L, 100))
        );

        when(orderRepository.existsByOrderNumber("VG-ORD-TEST-003"))
                .thenReturn(false);

        when(inventoryRepository.findActiveByIdForUpdate(1L))
                .thenReturn(Optional.of(item));

        assertThrows(
                IllegalArgumentException.class,
                () -> orderService.createOrder(request)
        );

        assertEquals(20, item.getQuantityReserved());

        verify(orderRepository, never()).save(any());
    }

    @Test
    void rejectOrderWhenInventoryItemDoesNotExist() {

        WarehouseOrderRequest request = new WarehouseOrderRequest(
                "VG-ORD-TEST-004",
                List.of(new OrderItemRequest(99L, 5))
        );

        when(orderRepository.existsByOrderNumber("VG-ORD-TEST-004"))
                .thenReturn(false);

        when(inventoryRepository.findActiveByIdForUpdate(99L))
                .thenReturn(Optional.empty());

        assertThrows(
                IllegalArgumentException.class,
                () -> orderService.createOrder(request)
        );

        verify(orderRepository, never()).save(any());
    }

    @Test
    void startPickingSuccessfully() {

        WarehouseOrder order = createOrder(
                OrderStatus.ALLOCATED,
                createInventoryItem(),
                5
        );

        when(orderRepository.findById(1L))
                .thenReturn(Optional.of(order));

        var response = orderService.startPicking(1L);

        assertEquals(OrderStatus.PICKING, response.status());
        assertEquals(OrderStatus.PICKING, order.getStatus());
    }

    @Test
    void rejectInvalidPickingTransition() {

        WarehouseOrder order = createOrder(
                OrderStatus.PICKING,
                createInventoryItem(),
                5
        );

        when(orderRepository.findById(1L))
                .thenReturn(Optional.of(order));

        assertThrows(
                IllegalArgumentException.class,
                () -> orderService.startPicking(1L)
        );
    }

    @Test
    void markOrderReadyForDispatchSuccessfully() {

        WarehouseOrder order = createOrder(
                OrderStatus.PICKING,
                createInventoryItem(),
                5
        );

        when(orderRepository.findById(1L))
                .thenReturn(Optional.of(order));

        var response = orderService.markReadyForDispatch(1L);

        assertEquals(
                OrderStatus.READY_FOR_DISPATCH,
                response.status()
        );
    }

    @Test
    void dispatchOrderSuccessfullyAndDeductStock() {

        InventoryItem item = createInventoryItem();

        WarehouseOrder order = createOrder(
                OrderStatus.READY_FOR_DISPATCH,
                item,
                10
        );

        when(orderRepository.findById(1L))
                .thenReturn(Optional.of(order));

        when(inventoryRepository.findActiveByIdForUpdate(1L))
                .thenReturn(Optional.of(item));

        var response = orderService.dispatchOrder(1L);

        assertEquals(OrderStatus.DISPATCHED, response.status());
        assertEquals(90, item.getQuantityOnHand());
        assertEquals(10, item.getQuantityReserved());
    }

    @Test
    void cancelOrderSuccessfullyAndReleaseReservation() {

        InventoryItem item = createInventoryItem();

        WarehouseOrder order = createOrder(
                OrderStatus.ALLOCATED,
                item,
                10
        );

        when(orderRepository.findById(1L))
                .thenReturn(Optional.of(order));

        when(inventoryRepository.findActiveByIdForUpdate(1L))
                .thenReturn(Optional.of(item));

        var response = orderService.cancelOrder(1L);

        assertEquals(OrderStatus.CANCELLED, response.status());
        assertEquals(100, item.getQuantityOnHand());
        assertEquals(10, item.getQuantityReserved());
    }

    @Test
    void rejectCancellationOfDispatchedOrder() {

        WarehouseOrder order = createOrder(
                OrderStatus.DISPATCHED,
                createInventoryItem(),
                5
        );

        when(orderRepository.findById(1L))
                .thenReturn(Optional.of(order));

        assertThrows(
                IllegalArgumentException.class,
                () -> orderService.cancelOrder(1L)
        );

        verify(inventoryRepository, never())
                .findActiveByIdForUpdate(any());
    }
}

