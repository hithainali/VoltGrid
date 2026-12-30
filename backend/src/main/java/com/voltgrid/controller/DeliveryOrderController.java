package com.voltgrid.controller;

import com.voltgrid.delivery.DeliveryOrderRequest;
import com.voltgrid.delivery.DeliveryOrderResponse;
import com.voltgrid.service.DeliveryOrderService;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/delivery-orders")
@CrossOrigin(origins = "http://localhost:5173")
public class DeliveryOrderController {

    private final DeliveryOrderService service;

    public DeliveryOrderController(DeliveryOrderService service) {
        this.service = service;
    }

    @GetMapping
    public List<DeliveryOrderResponse> getAllOrders() {
        return service.getAllOrders();
    }

    @GetMapping("/{id}")
    public DeliveryOrderResponse getOrderById(@PathVariable Long id) {
        return service.getOrderById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public DeliveryOrderResponse createOrder(
            @RequestBody DeliveryOrderRequest request) {
        return service.createOrder(request);
    }
}