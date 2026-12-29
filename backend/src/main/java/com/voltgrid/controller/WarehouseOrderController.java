
package com.voltgrid.controller;

import com.voltgrid.dto.WarehouseOrderRequest;
import com.voltgrid.dto.WarehouseOrderResponse;
import com.voltgrid.service.WarehouseOrderService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
public class WarehouseOrderController {

    private final WarehouseOrderService orderService;

    public WarehouseOrderController(WarehouseOrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public WarehouseOrderResponse createOrder(
            @Valid @RequestBody WarehouseOrderRequest request
    ) {
        return orderService.createOrder(request);
    }

    @GetMapping
    public List<WarehouseOrderResponse> getAllOrders() {
        return orderService.getAllOrders();
    }

    @GetMapping("/{id}")
    public WarehouseOrderResponse getOrderById(@PathVariable Long id) {
        return orderService.getOrderById(id);
    }

    @PatchMapping("/{id}/start-picking")
    public WarehouseOrderResponse startPicking(@PathVariable Long id) {
        return orderService.startPicking(id);
    }

    @PatchMapping("/{id}/ready")
    public WarehouseOrderResponse markReadyForDispatch(
            @PathVariable Long id
    ) {
        return orderService.markReadyForDispatch(id);
    }

    @PatchMapping("/{id}/dispatch")
    public WarehouseOrderResponse dispatchOrder(@PathVariable Long id) {
        return orderService.dispatchOrder(id);
    }

    @PatchMapping("/{id}/cancel")
    public WarehouseOrderResponse cancelOrder(@PathVariable Long id) {
        return orderService.cancelOrder(id);
    }
}
