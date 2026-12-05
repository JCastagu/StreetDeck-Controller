package com.example.demo.controllers;

import com.example.demo.entity.Usuario;
import com.example.demo.service.UsuarioService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/usuarios")
@Tag(name = "Usuarios", description = "CRUD de usuarios")
public class UsuarioController {

    private final UsuarioService usuarioService;

    public UsuarioController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    @Operation(summary = "Listar todos los usuarios")
    @GetMapping
    public ResponseEntity<List<Usuario>> getAllUsuarios() {
        List<Usuario> usuarios = usuarioService.findAll();
        return ResponseEntity.ok(usuarios);
    }

    @Operation(summary = "Buscar usuarios por nombre", description = "Busqueda parcial insensible a mayusculas")
    @GetMapping("/buscar")
    public ResponseEntity<List<Usuario>> getUsuariosByNombre(
            @RequestParam @Parameter(description = "Nombre a buscar") String nombre) {
        List<Usuario> usuarios = usuarioService.findByNombre(nombre);
        return ResponseEntity.ok(usuarios);
    }

    @Operation(summary = "Obtener usuario por ID")
    @GetMapping("/{id}")
    public ResponseEntity<Usuario> getUsuarioById(
            @PathVariable @Parameter(description = "ID del usuario") Integer id) {
        Optional<Usuario> usuario = usuarioService.findById(id);
        return usuario.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @Operation(summary = "Crear un nuevo usuario", description = "Para registro publico use POST /api/auth/register")
    @PostMapping
    public ResponseEntity<Usuario> createUsuario(@Valid @RequestBody Usuario usuario) {
        Usuario saved = usuarioService.save(usuario);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @Operation(summary = "Actualizar usuario completo")
    @PutMapping("/{id}")
    public ResponseEntity<Usuario> updateUsuario(
            @PathVariable @Parameter(description = "ID del usuario") Integer id,
            @Valid @RequestBody Usuario usuario) {
        if (!usuarioService.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        usuario.setId(id);
        Usuario updated = usuarioService.update(usuario);
        return ResponseEntity.ok(updated);
    }

    @Operation(summary = "Actualizar usuario parcialmente")
    @PatchMapping("/{id}")
    public ResponseEntity<Usuario> patchUsuario(
            @PathVariable @Parameter(description = "ID del usuario") Integer id,
            @RequestBody Map<String, Object> updates) {
        Optional<Usuario> optionalUsuario = usuarioService.findById(id);
        if (optionalUsuario.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        Usuario usuario = optionalUsuario.get();
        updates.forEach((key, value) -> {
            switch (key) {
                case "nombres" -> usuario.setNombres((String) value);
                case "apellidos" -> usuario.setApellidos((String) value);
                case "email" -> usuario.setEmail((String) value);
                case "rol" -> usuario.setRol((String) value);
            }
        });
        Usuario updated = usuarioService.update(usuario);
        return ResponseEntity.ok(updated);
    }

    @Operation(summary = "Eliminar usuario")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUsuario(
            @PathVariable @Parameter(description = "ID del usuario") Integer id) {
        if (!usuarioService.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        usuarioService.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
