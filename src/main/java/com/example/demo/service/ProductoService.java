package com.example.demo.service;

import com.example.demo.entity.Producto;
import com.example.demo.exception.InvalidProductoDataException;
import com.example.demo.repository.ProductoRepository;
import com.example.demo.validator.ProductoValidator;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class ProductoService {

    private final ProductoRepository productoRepository;

    public ProductoService(ProductoRepository productoRepository) {
        this.productoRepository = productoRepository;
    }

    @Transactional(readOnly = true)
    public List<Producto> getProductos(String categoria, String marca, String talla) {
        if ((categoria != null && !categoria.trim().isEmpty()) ||
            (marca != null && !marca.trim().isEmpty()) ||
            (talla != null && !talla.trim().isEmpty())) {
            return productoRepository.findByFiltros(
                    categoria != null && !categoria.trim().isEmpty() ? categoria : null,
                    marca != null && !marca.trim().isEmpty() ? marca : null,
                    talla != null && !talla.trim().isEmpty() ? talla : null
            );
        }
        return productoRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Optional<Producto> getProductoById(Integer id) {
        return productoRepository.findById(id);
    }

    @Transactional
    public Producto createProducto(Producto producto) throws InvalidProductoDataException {
        if (!validar(producto)) {
            throw new InvalidProductoDataException("Datos de producto invalidos");
        }
        return productoRepository.save(producto);
    }

    @Transactional
    public boolean updateProducto(Integer id, Producto producto) throws InvalidProductoDataException {
        if (!productoRepository.existsById(id)) {
            return false;
        }
        if (!validar(producto)) {
            throw new InvalidProductoDataException("Datos de producto invalidos");
        }
        producto.setId(id);
        productoRepository.save(producto);
        return true;
    }

    @Transactional
    public boolean deleteProducto(Integer id) {
        if (!productoRepository.existsById(id)) {
            return false;
        }
        productoRepository.deleteById(id);
        return true;
    }

    private boolean validar(Producto producto) {
        return ProductoValidator.validateNombre(producto.getNombre())
                && ProductoValidator.validateCategoria(producto.getCategoria())
                && ProductoValidator.validatePrecio(producto.getPrecio())
                && ProductoValidator.validateStock(producto.getStock());
    }
}
