
package com.voltgrid.service;

import com.voltgrid.dto.InventoryRequest;
import com.voltgrid.inventory.InventoryItem;
import com.voltgrid.repository.InventoryRepository;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class InventoryServiceTest {

    @Mock
    private InventoryRepository inventoryRepository;

    @InjectMocks
    private InventoryService inventoryService;

    private InventoryItem createItem() {

        InventoryItem item = new InventoryItem();

        item.setSku("BAT-001");
        item.setName("EV Battery Module");
        item.setQuantityOnHand(100);
        item.setQuantityReserved(20);
        item.setReorderLevel(20);
        item.setWarehouseLocation("Warehouse A");
        item.setActive(true);

        return item;
    }

    @Test
    void reserveStockSuccessfully() {

        InventoryItem item = createItem();

        when(inventoryRepository.findById(1L))
                .thenReturn(Optional.of(item));

        when(inventoryRepository.save(item))
                .thenReturn(item);

        var response = inventoryService.reserveStock(1L, 30);

        assertEquals(50, response.quantityReserved());
        assertEquals(50, response.availableQuantity());

        verify(inventoryRepository).save(item);
    }

    @Test
    void rejectReservationWhenStockIsInsufficient() {

        InventoryItem item = createItem();

        when(inventoryRepository.findById(1L))
                .thenReturn(Optional.of(item));

        assertThrows(
                IllegalArgumentException.class,
                () -> inventoryService.reserveStock(1L, 100)
        );

        verify(inventoryRepository, never()).save(any());
    }

    @Test
    void releaseReservedStockSuccessfully() {

        InventoryItem item = createItem();

        when(inventoryRepository.findById(1L))
                .thenReturn(Optional.of(item));

        when(inventoryRepository.save(item))
                .thenReturn(item);

        var response =
                inventoryService.releaseReservedStock(1L, 10);

        assertEquals(10, response.quantityReserved());
        assertEquals(90, response.availableQuantity());
    }

    @Test
    void rejectReleaseWhenQuantityExceedsReservation() {

        InventoryItem item = createItem();

        when(inventoryRepository.findById(1L))
                .thenReturn(Optional.of(item));

        assertThrows(
                IllegalArgumentException.class,
                () -> inventoryService.releaseReservedStock(1L, 30)
        );

        verify(inventoryRepository, never()).save(any());
    }

    @Test
    void rejectStockUpdateBelowReservedQuantity() {

        InventoryItem item = createItem();

        when(inventoryRepository.findById(1L))
                .thenReturn(Optional.of(item));

        assertThrows(
                IllegalArgumentException.class,
                () -> inventoryService.updateStock(1L, 10)
        );

        verify(inventoryRepository, never()).save(any());
    }

    @Test
    void identifyLowStockItems() {

        InventoryItem item = createItem();

        item.setQuantityOnHand(35);
        item.setQuantityReserved(20);

        when(inventoryRepository.findByActiveTrue())
                .thenReturn(List.of(item));

        var result = inventoryService.getLowStockItems();

        assertEquals(1, result.size());
        assertTrue(result.get(0).lowStock());
        assertEquals(15, result.get(0).availableQuantity());
    }

    @Test
    void rejectDuplicateSku() {

        InventoryRequest request = new InventoryRequest(
                "BAT-001",
                "EV Battery Module",
                "Battery",
                100,
                20,
                "Warehouse A"
        );

        when(inventoryRepository.existsBySku("BAT-001"))
                .thenReturn(true);

        assertThrows(
                IllegalArgumentException.class,
                () -> inventoryService.createInventoryItem(request)
        );

        verify(inventoryRepository, never()).save(any());
    }
}
