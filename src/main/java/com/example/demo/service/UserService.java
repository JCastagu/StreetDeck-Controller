package com.example.demo.service;

import com.example.demo.dto.UserDTO;
import com.example.demo.exception.InvalidUserDataException;
import com.example.demo.repository.UserRepository;
import com.example.demo.validator.UserValidator;

import java.sql.SQLException;

public class UserService {
    private UserRepository userRepository = new UserRepository();

    public UserDTO getUserById(int id) throws SQLException {
        return userRepository.findById(id);
    }

    public void createUser(String nombres, String apellidos, String email, String rol, String contrasena)
            throws SQLException, InvalidUserDataException {
        if (!UserValidator.validateName(nombres) || !UserValidator.validateEmail(email)) {
            throw new InvalidUserDataException("Invalid user data");
        }
        UserDTO user = new UserDTO(0, nombres, apellidos, email, rol);
        userRepository.save(user, contrasena);
    }
}