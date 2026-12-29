
package com.voltgrid.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record InventoryRequest(

        @NotBlank
        String sku,

        @NotBlank
        String name,

        String description,

        @NotNull
        @Min(0)
        Integer quantityOnHand,

        @NotNull
        @Min(0)
        Integer reorderLevel,

        @NotBlank
        String warehouseLocation

) {}
