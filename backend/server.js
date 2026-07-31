const express = require("express");
const cors = require("cors");
const path = require("path");

const rutasUsuarios = require("./routes/usuarios");
const rutasProductos = require("./routes/productos");
const rutasCategorias = require("./routes/categorias");
const rutasPersonalizaciones = require("./routes/personalizaciones");
const rutasContacto = require("./routes/contacto");
const rutasCarrito = require("./routes/carrito");

const app = express();

// Permite que el frontend use esta api para hacer peticiones desde otro dominio (localhost:3000)
app.use(cors());

// Permite leer datos json
app.use(express.json());

// Carpeta publica para ver las imagenes subidas por el usuario
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Rutas de la API
app.use("/api/usuarios", rutasUsuarios);
app.use("/api/productos", rutasProductos);
app.use("/api/categorias", rutasCategorias);
app.use("/api/personalizaciones", rutasPersonalizaciones);
app.use("/api/contacto", rutasContacto);
app.use("/api/carrito", rutasCarrito);

app.get("/api/ping", (req, res) => {
    res.json({ mensaje: "El servidor esta funcionando correctamente" });
});

const PUERTO = 5000;
app.listen(PUERTO, () => {
    console.log(`Servidor corriendo en http://127.0.0.1:${PUERTO}`);
});
