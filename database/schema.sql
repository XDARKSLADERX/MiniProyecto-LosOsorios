CREATE DATABASE IF NOT EXISTS tienda_osorios;
USE tienda_osorios;

CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    foto_perfil VARCHAR(255) DEFAULT NULL,
    fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categorias (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(50) NOT NULL,
    color_fondo VARCHAR(20) DEFAULT '#f4ece1'
);

CREATE TABLE productos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    descripcion TEXT,
    precio DECIMAL(10,2) NOT NULL,
    categoria_id INT,
    imagen VARCHAR(255) DEFAULT 'osito.svg',
    FOREIGN KEY (categoria_id) REFERENCES categorias(id)
);

CREATE TABLE personalizaciones (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    nombre_osito VARCHAR(100),
    color_pelaje VARCHAR(30),
    color_ropa VARCHAR(30),
    accesorio VARCHAR(50),
    mensaje TEXT,
    fecha DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

CREATE TABLE mensajes_contacto (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    mensaje TEXT NOT NULL,
    fecha DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE carrito (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    producto_id INT NOT NULL,
    cantidad INT DEFAULT 1,
    fecha DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
    FOREIGN KEY (producto_id) REFERENCES productos(id)
);

INSERT INTO categorias (nombre, color_fondo) VALUES
('Clasico', '#f4ece1'),
('Gigante', '#e5f1ee'),
('Graduacion', '#ececec'),
('Romantico', '#f9e1e6');

INSERT INTO productos (nombre, descripcion, precio, categoria_id) VALUES
('Osito Clasico', 'Osito de peluche tradicional, ideal para cualquier ocasion.', 45000, 1),
('Osito Gigante', 'Osito de gran tamano, perfecto para sorprender en grande.', 120000, 2),
('Osito Graduacion', 'Osito con birrete, ideal para celebrar un logro academico.', 55000, 3),
('Osito Romantico', 'Osito con corazon, perfecto para San Valentin o aniversarios.', 50000, 4);