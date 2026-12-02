package com.example.demo.repository;

import com.example.demo.entity.Producto;
import org.springframework.stereotype.Repository;

import javax.sql.DataSource;
import java.sql.*;
import java.util.ArrayList;
import java.util.List;

@Repository
public class ProductoRepository {

    private final DataSource dataSource;

    public ProductoRepository(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    public List<Producto> findAll() throws SQLException {
        String sql = "SELECT id, nombre, precio, categoria, marca, talla, stock, urlImagen FROM productos";
        List<Producto> lista = new ArrayList<>();
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                lista.add(mapRow(rs));
            }
        }
        return lista;
    }

    public List<Producto> findByCategoria(String categoria) throws SQLException {
        String sql = "SELECT id, nombre, precio, categoria, marca, talla, stock, urlImagen FROM productos WHERE categoria = ?";
        List<Producto> lista = new ArrayList<>();
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setString(1, categoria);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    lista.add(mapRow(rs));
                }
            }
        }
        return lista;
    }

    // Filtro por marca
    public List<Producto> findByMarca(String marca) throws SQLException {
        String sql = "SELECT id, nombre, precio, categoria, marca, talla, stock, urlImagen FROM productos WHERE marca = ?";
        List<Producto> lista = new ArrayList<>();
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setString(1, marca);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    lista.add(mapRow(rs));
                }
            }
        }
        return lista;
    }

    // Filtro por talla
    public List<Producto> findByTalla(String talla) throws SQLException {
        String sql = "SELECT id, nombre, precio, categoria, marca, talla, stock, urlImagen FROM productos WHERE talla = ?";
        List<Producto> lista = new ArrayList<>();
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setString(1, talla);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    lista.add(mapRow(rs));
                }
            }
        }
        return lista;
    }

    public Producto findById(Long id) throws SQLException {
        String sql = "SELECT id, nombre, precio, categoria, marca, talla, stock, urlImagen FROM productos WHERE id = ?";
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setLong(1, id);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return mapRow(rs);
                }
            }
        }
        return null;
    }

    public Producto save(Producto p) throws SQLException {
        String sql = "INSERT INTO productos (nombre, precio, categoria, marca, talla, stock, urlImagen) VALUES (?, ?, ?, ?, ?, ?, ?)";
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {

            ps.setString(1, p.getNombre());
            ps.setBigDecimal(2, p.getPrecio());
            ps.setString(3, p.getCategoria());
            ps.setString(4, p.getMarca());
            ps.setString(5, p.getTalla());
            ps.setInt(6, p.getStock());
            ps.setString(7, p.getUrlImagen());
            ps.executeUpdate();

            try (ResultSet keys = ps.getGeneratedKeys()) {
                if (keys.next()) {
                    p.setId(keys.getInt(1));
                }
            }
        }
        return p;
    }

    public boolean update(Long id, Producto p) throws SQLException {
        String sql = "UPDATE productos SET nombre = ?, precio = ?, categoria = ?, marca = ?, talla = ?, stock = ?, urlImagen = ? WHERE id = ?";
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {

            ps.setString(1, p.getNombre());
            ps.setBigDecimal(2, p.getPrecio());
            ps.setString(3, p.getCategoria());
            ps.setString(4, p.getMarca());
            ps.setString(5, p.getTalla());
            ps.setInt(6, p.getStock());
            ps.setString(7, p.getUrlImagen());
            ps.setLong(8, id);
            return ps.executeUpdate() > 0;
        }
    }

    public boolean deleteById(Long id) throws SQLException {
        String sql = "DELETE FROM productos WHERE id = ?";
        try (Connection con = dataSource.getConnection();
             PreparedStatement ps = con.prepareStatement(sql)) {

            ps.setLong(1, id);
            return ps.executeUpdate() > 0;
        }
    }

    private Producto mapRow(ResultSet rs) throws SQLException {
        Producto p = new Producto();
        p.setId(rs.getInt("id"));
        p.setNombre(rs.getString("nombre"));
        p.setPrecio(rs.getBigDecimal("precio"));
        p.setCategoria(rs.getString("categoria"));
        p.setMarca(rs.getString("marca"));
        p.setTalla(rs.getString("talla"));
        p.setStock(rs.getInt("stock"));
        p.setUrlImagen(rs.getString("urlImagen"));
        return p;
    }
}