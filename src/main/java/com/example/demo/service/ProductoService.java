package com.example.demo.service;

import com.example.demo.entity.Producto;
import com.example.demo.exception.InvalidProductoDataException;
import com.example.demo.repository.ProductoRepository;
import com.example.demo.validator.ProductoValidator;

import org.springframework.stereotype.Service;

import java.sql.SQLException;
import java.util.List;

@Service
public class ProductoService {

    private final ProductoRepository productoRepository;

    public ProductoService(ProductoRepository productoRepository) {
        this.productoRepository = productoRepository;
    }

    // Obtener todos los productos o filtrarlos por categoria, marca o talla
    public List<Producto> getProductos(String categoria, String marca, String talla) throws SQLException {
        if (categoria != null && !categoria.trim().isEmpty()) {
            return productoRepository.findByCategoria(categoria);
        }
        if (marca != null && !marca.trim().isEmpty()) {
            return productoRepository.findByMarca(marca);
        }
        if (talla != null && !talla.trim().isEmpty()) {
            return productoRepository.findByTalla(talla);
        }
        return productoRepository.findAll();
    }

    public Producto getProductoById(Long id) throws SQLException {
        return productoRepository.findById(id);
    }

    public Producto createProducto(Producto producto) throws SQLException, InvalidProductoDataException {
        if (!validar(producto)) {
            throw new InvalidProductoDataException("Datos de producto invalidos");
        }
        return productoRepository.save(producto);
    }

    public boolean updateProducto(Long id, Producto producto) throws SQLException, InvalidProductoDataException {
        if (!validar(producto)) {
            throw new InvalidProductoDataException("Datos de producto invalidos");
        }
        return productoRepository.update(id, producto);
    }

    public boolean deleteProducto(Long id) throws SQLException {
        return productoRepository.deleteById(id);
    }

    private boolean validar(Producto producto) {
        return ProductoValidator.validateNombre(producto.getNombre())
                && ProductoValidator.validateCategoria(producto.getCategoria())
                && ProductoValidator.validatePrecio(producto.getPrecio())
                && ProductoValidator.validateStock(producto.getStock());
    }
}