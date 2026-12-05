package com.example.demo.dto;

public class AuthResponse {

    private boolean success;
    private String message;
    private Integer userId;
    private String email;
    private String nombres;
    private String apellidos;
    private String rol;

    public AuthResponse() {}

    public AuthResponse(boolean success, String message, Integer userId, String email, String nombres, String apellidos, String rol) {
        this.success = success;
        this.message = message;
        this.userId = userId;
        this.email = email;
        this.nombres = nombres;
        this.apellidos = apellidos;
        this.rol = rol;
    }

    public boolean isSuccess() { return success; }
    public void setSuccess(boolean success) { this.success = success; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public Integer getUserId() { return userId; }
    public void setUserId(Integer userId) { this.userId = userId; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getNombres() { return nombres; }
    public void setNombres(String nombres) { this.nombres = nombres; }

    public String getApellidos() { return apellidos; }
    public void setApellidos(String apellidos) { this.apellidos = apellidos; }

    public String getRol() { return rol; }
    public void setRol(String rol) { this.rol = rol; }
}
