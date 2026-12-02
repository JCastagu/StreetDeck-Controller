-- =============================================
-- Base de datos del proyecto (SENA / StreetDeck)
-- Ejecutar este script antes de correr la app:
--   mysql -u root -p < database.sql
-- =============================================

CREATE DATABASE IF NOT EXISTS crud;
USE crud;

DROP TABLE IF EXISTS compras;
DROP TABLE IF EXISTS productos;
DROP TABLE IF EXISTS usuarios;

CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombres VARCHAR(100) NOT NULL,
    apellidos VARCHAR(100) NOT NULL,
    contraseña VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    rol VARCHAR(50) NOT NULL DEFAULT 'cliente'
);

CREATE TABLE productos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    precio DECIMAL(10, 2) NOT NULL CHECK (precio >= 0),
    categoria VARCHAR(100),
    marca VARCHAR(100),
    talla VARCHAR(50),
    stock INT NOT NULL DEFAULT 0 CHECK (stock >= 0),
    urlImagen VARCHAR(512)
);

CREATE TABLE compras (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    id_producto INT NOT NULL,
    fecha_compra DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    cantidad INT NOT NULL CHECK (cantidad > 0),
    CONSTRAINT fk_compra_usuario FOREIGN KEY (id_usuario) REFERENCES usuarios(id),
    CONSTRAINT fk_compra_producto FOREIGN KEY (id_producto) REFERENCES productos(id)
);