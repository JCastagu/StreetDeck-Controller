package com.example.demo.config;

import com.example.demo.entity.Producto;
import com.example.demo.entity.Usuario;
import com.example.demo.repository.ProductoRepository;
import com.example.demo.repository.UsuarioRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

/**
 * Carga datos iniciales (seed) al arrancar la aplicacion si la base de
 * datos esta vacia. Es idempotente: no duplica registros existentes.
 *
 *  - Usuario administrador por defecto:  admin@streetdeck.co / 123456  (rol admin)
 *  - Catalogo de productos de ejemplo para StreetDeck.
 *
 * NOTA: es un "seeder" (CommandLineRunner), NO un controlador. La contrasena
 * del admin se encripta con el mismo {@link PasswordEncoder} (BCrypt) que usa
 * el login, por lo que el hash siempre es valido para este entorno.
 */
@Component
public class DataSeeder implements CommandLineRunner {

    private final UsuarioRepository usuarioRepository;
    private final ProductoRepository productoRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(UsuarioRepository usuarioRepository,
                      ProductoRepository productoRepository,
                      PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.productoRepository = productoRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        seedUsuarios();
        seedProductos();
    }

    private void seedUsuarios() {
        if (!usuarioRepository.existsByEmail("admin@streetdeck.co")) {
            usuarioRepository.save(new Usuario(
                    "Admin", "StreetDeck", "admin@streetdeck.co",
                    passwordEncoder.encode("123456"), "admin"));
        }
    }

    private void seedProductos() {
        if (productoRepository.count() > 0) {
            return;
        }

        productoRepository.saveAll(List.of(
                /* --- Decks / Tablas (ancho en pulgadas para el customizador) --- */
                new Producto("Tabla Santa Cruz Classic 8.0\"", bd("289000"), "Decks", "Santa Cruz", "8.0\"", 6, null),
                new Producto("Tabla Baker Logo 8.25\"", bd("275000"), "Decks", "Baker", "8.25\"", 4, null),
                new Producto("Tabla Element Section 8.0\"", bd("259000"), "Decks", "Element", "8.0\"", 8, null),
                new Producto("Tabla Monk Blank 8.5\"", bd("199000"), "Decks", "Monk", "8.5\"", 3, null),

                /* --- Trucks / Ejes (medida en mm) --- */
                new Producto("Ejes Independent Stage 11 139mm", bd("329000"), "Trucks", "Independent", "139mm", 5, null),
                new Producto("Ejes Thunder Polished 147mm", bd("299000"), "Trucks", "Thunder", "147mm", 4, null),
                new Producto("Ejes Tensor Mag Light 149mm", bd("349000"), "Trucks", "Tensor", "149mm", 2, null),

                /* --- Ruedas --- */
                new Producto("Ruedas Spitfire Formula Four 54mm", bd("189000"), "Ruedas", "Spitfire", "54mm", 10, null),
                new Producto("Ruedas Bones STF 53mm", bd("199000"), "Ruedas", "Bones", "53mm", 7, null),

                /* --- Accesorios: Lijas --- */
                new Producto("Lija Grizzly Grip Negro", bd("45000"), "Accesorios", "Grizzly", "Universal", 20, null),
                new Producto("Lija Mob Grip Negra", bd("39000"), "Accesorios", "Mob Grip", "Universal", 15, null),

                /* --- Accesorios: Rodamientos --- */
                new Producto("Rodamientos Bones Reds (pack 8)", bd("129000"), "Accesorios", "Bones", "Estándar", 12, null),
                new Producto("Rodamientos Bronson G3 (pack 8)", bd("159000"), "Accesorios", "Bronson", "Estándar", 6, null),

                /* --- Ropa --- */
                new Producto("Hoodie StreetDeck Urbano", bd("179000"), "Ropa", "StreetDeck", "M", 14, null),
                new Producto("Camiseta Thrasher Logo", bd("99000"), "Ropa", "Thrasher", "L", 25, null),
                new Producto("Gorra Dickies Snapback", bd("89000"), "Ropa", "Dickies", "Única", 18, null),

                /* --- Calzado --- */
                new Producto("Tenis Vans Old Skool Pro", bd("359000"), "Calzado", "Vans", "42", 9, null),
                new Producto("Tenis Nike SB Dunk Low", bd("429000"), "Calzado", "Nike SB", "41", 5, null)
        ));
    }

    private static BigDecimal bd(String value) {
        return new BigDecimal(value);
    }
}
