package com.example.demo.service;

import com.example.demo.dto.ProductoDTO;
import com.example.demo.repository.ProductoRepository;

import java.sql.SQLException;

public class ProductoService { 
    private ProductoRepository productoRepository = new ProductoRepository(); 
 
    public ProductoDTO getProductoById(int id) throws SQLException { 
        return productoRepository.findById(id); 
    } 
 
    // Método para crear y guardar un producto
    public void createProducto(String marca, String modelo, double precio) throws SQLException, InvalidProductoDataException { 
        if (!ProductoValidator.validateMarca(marca) || !ProductoValidator.validatePrecio(precio)) { 
            throw new InvalidProductoDataException("Datos de producto inválidos"); 
        } 
        
        ProductoDTO producto = new ProductoDTO(0, marca, modelo, precio); 
        productoRepository.save(producto); 
    } 
}