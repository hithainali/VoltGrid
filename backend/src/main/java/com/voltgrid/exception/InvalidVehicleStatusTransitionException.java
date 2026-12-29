package com.voltgrid.exception;

public class InvalidVehicleStatusTransitionException extends RuntimeException {

    public InvalidVehicleStatusTransitionException(String message) {
        super(message);
    }
}