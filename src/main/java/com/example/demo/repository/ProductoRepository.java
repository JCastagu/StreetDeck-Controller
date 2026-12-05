package com.example.demo.repository;

import com.example.demo.entity.Producto;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductoRepository extends JpaRepository<Producto, Integer> {

    List<Producto> findByCategoria(String categoria);

    List<Producto> findByMarca(String marca);

    List<Producto> findByTalla(String talla);

    @Query("SELECT p FROM Producto p WHERE (:categoria IS NULL OR p.categoria = :categoria) " +
           "AND (:marca IS NULL OR p.marca = :marca) " +
           "AND (:talla IS NULL OR p.talla = :talla)")
    List<Producto> findByFiltros(@Param("categoria") String categoria,
                                  @Param("marca") String marca,
                                  @Param("talla") String talla);
}
