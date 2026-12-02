package com.example.demo;

import com.example.demo.dto.UserDTO;
import com.example.demo.exception.InvalidUserDataException;
import com.example.demo.service.UserService;

import java.sql.SQLException;

public class Main {
    public static void main(String[] args) {
        UserService userService = new UserService();
        try {
            // Crear un nuevo usuario
            userService.createUser("John", "Doe", "john.doe@example.com", "cliente", "123456");

            // Obtener el usuario por ID
            UserDTO user = userService.getUserById(1);
            if (user != null) {
                System.out.println("User ID: " + user.getId());
                System.out.println("Nombres: " + user.getNombres());
                System.out.println("Apellidos: " + user.getApellidos());
                System.out.println("Email: " + user.getEmail());
                System.out.println("Rol: " + user.getRol());
            } else {
                System.out.println("User not found.");
            }
        } catch (SQLException e) {
            e.printStackTrace();
        } catch (InvalidUserDataException e) {
            System.err.println(e.getMessage());
        }
    }
}