package com.example.demo.controllers;

import com.example.demo.entity.Producto;
import com.example.demo.exception.InvalidProductoDataException;
import com.example.demo.service.ProductoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.sql.SQLException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/productos")
@Tag(name = "Productos", description = "API para la gestion y consulta de productos de StreetDeck")
public class ProductoController {

    private final ProductoService productoService;

    @Autowired
    public ProductoController(ProductoService productoService) {
        this.productoService = productoService;
    }

    @Operation(summary = "Obtener productos", description = "Devuelve todos los productos o los filtra por categoria, marca o talla.")
    @GetMapping
    public Map<String, Object> listarProductos(
            @RequestParam(value = "categoria", required = false)
            @Parameter(description = "Categoria de skate") String categoria,
            @RequestParam(value = "marca", required = false)
            @Parameter(description = "Marca del producto") String marca,
            @RequestParam(value = "talla", required = false)
            @Parameter(description = "Talla o medida en pulgadas") String talla) throws SQLException {
        List<Producto> productos = productoService.getProductos(categoria, marca, talla);
        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("mensaje", "Catalogo de StreetDeck obtenido correctamente");
        respuesta.put("categoriaFiltro", categoria);
        respuesta.put("marcaFiltro", marca);
        respuesta.put("tallaFiltro", talla);
        respuesta.put("productos", productos);
        return respuesta;
    }

    @Operation(summary = "Buscar producto por ID", description = "Busca un producto por su identificador.")
    @GetMapping("/{id}")
    public Map<String, Object> obtenerProductoPorId(
            @PathVariable("id") @Parameter(description = "ID del producto", required = true) Long id,
            @RequestHeader(value = "Authorization", required = false) @Parameter(description = "Token") String token) throws SQLException {
        Producto producto = productoService.getProductoById(id);
        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("idProducto", id);
        respuesta.put("producto", producto);
        respuesta.put("mensaje", producto != null ? "Producto encontrado" : "Producto no encontrado");
        respuesta.put("tokenRecibido", token);
        return respuesta;
    }

    @Operation(summary = "Registrar nuevo producto", description = "Crea un producto en la base de datos.")
    @PostMapping
    public Map<String, Object> crearProducto(
            @RequestBody @Parameter(description = "Datos del producto", required = true) Producto producto,
            @RequestHeader(value = "X-User-Role", required = false) @Parameter(description = "Rol del usuario") String rol) throws SQLException, InvalidProductoDataException {
        Producto nuevo = productoService.createProducto(producto);
        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("mensaje", "Producto agregado con exito a StreetDeck");
        respuesta.put("datosProducto", nuevo);
        respuesta.put("rolUsuario", rol);
        return respuesta;
    }

    @Operation(summary = "Actualizar producto", description = "Actualiza los datos de un producto existente.")
    @PutMapping("/{id}")
    public Map<String, Object> actualizarProducto(
            @PathVariable("id") @Parameter(description = "ID del producto", required = true) Long id,
            @RequestBody @Parameter(description = "Datos nuevos del producto", required = true) Producto producto) throws SQLException, InvalidProductoDataException {
        boolean actualizado = productoService.updateProducto(id, producto);
        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("mensaje", actualizado ? "Producto actualizado correctamente" : "Producto no encontrado");
        respuesta.put("idActualizado", id);
        return respuesta;
    }

    @Operation(summary = "Eliminar producto", description = "Elimina un producto por su ID.")
    @DeleteMapping("/{id}")
    public Map<String, Object> eliminarProducto(
            @PathVariable("id") @Parameter(description = "ID del producto", required = true) Long id) throws SQLException {
        boolean eliminado = productoService.deleteProducto(id);
        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("mensaje", eliminado ? "Producto eliminado correctamente de StreetDeck" : "Producto no encontrado");
        respuesta.put("idEliminado", id);
        return respuesta;
    }
}