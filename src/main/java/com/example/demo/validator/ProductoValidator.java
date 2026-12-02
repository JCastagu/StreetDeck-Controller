package com.example.demo.validator;

import java.math.BigDecimal;

public class ProductoValidator {
    public static boolean validateNombre(String nombre) {
        return nombre != null && !nombre.trim().isEmpty();
    }

    public static boolean validateCategoria(String categoria) {
        return categoria != null && !categoria.trim().isEmpty();
    }

    public static boolean validatePrecio(BigDecimal precio) {
        return precio != null && precio.compareTo(BigDecimal.ZERO) >= 0;
    }

    public static boolean validateStock(int stock) {
        return stock >= 0;
    }
}