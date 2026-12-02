package com.example.demo.service;

import com.example.demo.entity.Usuario;
import com.example.demo.repository.UsuarioRepository;
import com.example.demo.validator.UserValidator;

import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class UsuarioService {
    private final UsuarioRepository usuarioRepository;

    @Autowired
    public UsuarioService(UsuarioRepository usuarioRepository) {
        this.usuarioRepository = usuarioRepository;
        // Inicializamos algunos datos de ejemplo
        initSampleData();
    }

    private void initSampleData() {
        save(new Usuario("Juan Pérez", "juan@example.com", 30));
        save(new Usuario("María López", "maria@example.com", 25));
        save(new Usuario("Carlos Ruiz", "carlos@example.com", 40));
    }

    // Crear un nuevo usuario
    public Usuario save(Usuario usuario) {
        if (!UserValidator.validateName(usuario.getNombre()) || !UserValidator.validateEmail(usuario.getEmail())) {
            throw new IllegalArgumentException("Datos de usuario invalidos");
        }
        return usuarioRepository.save(usuario);
    }

    // Obtener un usuario por ID
    public Usuario findById(String id) {
        return usuarioRepository.findById(id);
    }

    // Listar todos los usuarios
    public List<Usuario> findAll() {
        return usuarioRepository.findAll();
    }

    // Buscar por nombre
    public List<Usuario> findByNombre(String nombre) {
        return usuarioRepository.findByNombreContaining(nombre);
    }

    // Actualizar un usuario
    public Usuario update(Usuario usuario) {
        return usuarioRepository.update(usuario);
    }

    // Actualización parcial
    public Usuario patch(String id, Map<String, Object> updates) {
        Usuario usuario = usuarioRepository.findById(id);
        if (usuario != null) {
            updates.forEach((key, value) -> {
                switch (key) {
                    case "nombre":
                        usuario.setNombre((String) value);
                        break;
                    case "email":
                        usuario.setEmail((String) value);
                        break;
                    case "edad":
                        usuario.setEdad((Integer) value);
                        break;
                }
            });
            return usuarioRepository.update(usuario);
        }
        return null;
    }

    // Eliminar un usuario
    public void deleteById(String id) {
        usuarioRepository.deleteById(id);
    }
}