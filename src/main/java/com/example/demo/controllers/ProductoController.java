package com.example.demo.controllers;

import com.example.demo.entity.Producto;
import com.example.demo.exception.InvalidProductoDataException;
import com.example.demo.service.ProductoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.HashMap;

@RestController
@RequestMapping("/api/productos")
@Tag(name = "Productos", description = "CRUD de productos de StreetDeck")
public class ProductoController {

    private final ProductoService productoService;

    public ProductoController(ProductoService productoService) {
        this.productoService = productoService;
    }

    @Operation(summary = "Listar productos con filtros opcionales")
    @GetMapping
    public ResponseEntity<Map<String, Object>> listarProductos(
            @RequestParam(required = false) @Parameter(description = "Categoria de skate") String categoria,
            @RequestParam(required = false) @Parameter(description = "Marca del producto") String marca,
            @RequestParam(required = false) @Parameter(description = "Talla en pulgadas") String talla) {
        List<Producto> productos = productoService.getProductos(categoria, marca, talla);
        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("mensaje", "Catalogo de StreetDeck obtenido correctamente");
        respuesta.put("categoriaFiltro", categoria);
        respuesta.put("marcaFiltro", marca);
        respuesta.put("tallaFiltro", talla);
        respuesta.put("productos", productos);
        return ResponseEntity.ok(respuesta);
    }

    @Operation(summary = "Obtener producto por ID")
    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> obtenerProductoPorId(
            @PathVariable @Parameter(description = "ID del producto") Integer id) {
        var optionalProducto = productoService.getProductoById(id);
        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("idProducto", id);
        if (optionalProducto.isPresent()) {
            respuesta.put("producto", optionalProducto.get());
            respuesta.put("mensaje", "Producto encontrado");
        } else {
            respuesta.put("producto", null);
            respuesta.put("mensaje", "Producto no encontrado");
        }
        return ResponseEntity.ok(respuesta);
    }

    @Operation(summary = "Crear nuevo producto")
    @PostMapping
    public ResponseEntity<Map<String, Object>> crearProducto(
            @Valid @RequestBody @Parameter(description = "Datos del producto") Producto producto) throws InvalidProductoDataException {
        Producto nuevo = productoService.createProducto(producto);
        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("mensaje", "Producto agregado con exito a StreetDeck");
        respuesta.put("datosProducto", nuevo);
        return ResponseEntity.status(HttpStatus.CREATED).body(respuesta);
    }

    @Operation(summary = "Actualizar producto")
    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> actualizarProducto(
            @PathVariable @Parameter(description = "ID del producto") Integer id,
            @Valid @RequestBody @Parameter(description = "Datos nuevos del producto") Producto producto) throws InvalidProductoDataException {
        boolean actualizado = productoService.updateProducto(id, producto);
        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("mensaje", actualizado ? "Producto actualizado correctamente" : "Producto no encontrado");
        respuesta.put("idActualizado", id);
        HttpStatus status = actualizado ? HttpStatus.OK : HttpStatus.NOT_FOUND;
        return ResponseEntity.status(status).body(respuesta);
    }

    @Operation(summary = "Eliminar producto")
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> eliminarProducto(
            @PathVariable @Parameter(description = "ID del producto") Integer id) {
        boolean eliminado = productoService.deleteProducto(id);
        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("mensaje", eliminado ? "Producto eliminado correctamente de StreetDeck" : "Producto no encontrado");
        respuesta.put("idEliminado", id);
        HttpStatus status = eliminado ? HttpStatus.OK : HttpStatus.NOT_FOUND;
        return ResponseEntity.status(status).body(respuesta);
    }
}
