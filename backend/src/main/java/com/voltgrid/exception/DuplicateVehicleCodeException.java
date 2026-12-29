package com.voltgrid.exception;

public class DuplicateVehicleCodeException extends RuntimeException {

    public DuplicateVehicleCodeException(String message) {
        super(message);
    }
}