package com.example.demo.service;

public class ProductoValidator {
    public static boolean validateMarca(String marca) {
        return marca != null && !marca.trim().isEmpty();
    }

    public static boolean validatePrecio(double precio) {
        return precio > 0;
    }
}