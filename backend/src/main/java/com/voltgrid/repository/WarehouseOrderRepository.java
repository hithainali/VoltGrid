package com.voltgrid.repository;

import com.voltgrid.orders.WarehouseOrder;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface WarehouseOrderRepository
        extends JpaRepository<WarehouseOrder, Long> {

    boolean existsByOrderNumber(String orderNumber);

    Optional<WarehouseOrder> findByOrderNumber(String orderNumber);
}