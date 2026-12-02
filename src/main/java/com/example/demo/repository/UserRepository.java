package com.example.demo.repository;

import com.example.demo.config.DatabaseConfig;
import com.example.demo.dto.UserDTO;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;

public class UserRepository {
    public UserDTO findById(int id) throws SQLException {
        String query = "SELECT id, nombres, apellidos, email, rol FROM usuarios WHERE id = ?";
        try (Connection connection = DatabaseConfig.getConnection();
             PreparedStatement statement = connection.prepareStatement(query)) {
            statement.setInt(1, id);
            try (ResultSet resultSet = statement.executeQuery()) {
                if (resultSet.next()) {
                    return new UserDTO(
                            resultSet.getInt("id"),
                            resultSet.getString("nombres"),
                            resultSet.getString("apellidos"),
                            resultSet.getString("email"),
                            resultSet.getString("rol")
                    );
                } else {
                    return null;
                }
            }
        }
    }

    public void save(UserDTO user, String contrasena) throws SQLException {
        String query = "INSERT INTO usuarios (nombres, apellidos, email, contraseña, rol) VALUES (?, ?, ?, ?, ?)";
        try (Connection connection = DatabaseConfig.getConnection();
             PreparedStatement statement = connection.prepareStatement(query)) {
            statement.setString(1, user.getNombres());
            statement.setString(2, user.getApellidos());
            statement.setString(3, user.getEmail());
            statement.setString(4, contrasena);
            statement.setString(5, user.getRol());
            statement.executeUpdate();
        }
    }
}