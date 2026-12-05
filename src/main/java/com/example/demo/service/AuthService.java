package com.example.demo.service;

import com.example.demo.dto.AuthResponse;
import com.example.demo.dto.LoginRequest;
import com.example.demo.dto.RegisterRequest;
import com.example.demo.entity.Usuario;
import com.example.demo.repository.UsuarioRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (usuarioRepository.existsByEmail(request.getEmail())) {
            return new AuthResponse(false, "El email ya esta registrado", null, null, null, null, null);
        }

        Usuario usuario = new Usuario(
                request.getNombres(),
                request.getApellidos(),
                request.getEmail(),
                passwordEncoder.encode(request.getContrasena()),
                request.getRol() != null ? request.getRol() : "cliente"
        );

        Usuario saved = usuarioRepository.save(usuario);

        return new AuthResponse(true, "Usuario registrado correctamente", saved.getId(),
                saved.getEmail(), saved.getNombres(), saved.getApellidos(), saved.getRol());
    }

    public AuthResponse login(LoginRequest request) {
        Usuario usuario = usuarioRepository.findByEmail(request.getEmail()).orElse(null);

        if (usuario == null) {
            return new AuthResponse(false, "Usuario no encontrado", null, null, null, null, null);
        }

        if (!passwordEncoder.matches(request.getContrasena(), usuario.getContrasena())) {
            return new AuthResponse(false, "Credenciales invalidas", null, null, null, null, null);
        }

        return new AuthResponse(true, "Login exitoso", usuario.getId(),
                usuario.getEmail(), usuario.getNombres(), usuario.getApellidos(), usuario.getRol());
    }
}
