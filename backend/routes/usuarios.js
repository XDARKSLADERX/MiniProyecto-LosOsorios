// routes/usuarios.js
const express = require("express");
const router = express.Router();
const crypto = require("crypto");
const pool = require("../db");
const upload = require("../middleware/upload");

// Convierte el password en un texto encriptado (hash).
// Usamos "crypto" porque ya viene incluido en Node, no toca instalar nada.
function encriptar(password) {
    return crypto.createHash("sha256").update(password).digest("hex");
}

// ---------------------------------------------------------
// REGISTRO
// ---------------------------------------------------------
router.post("/registro", async (req, res) => {
    const { nombre, email, password } = req.body;

    if (!nombre || !email || !password) {
        return res.status(400).json({ error: "Todos los campos son obligatorios" });
    }

    try {
        const passwordEncriptado = encriptar(password);

        await pool.query(
            "INSERT INTO usuarios (nombre, email, password) VALUES (?, ?, ?)",
            [nombre, email, passwordEncriptado]
        );

        res.status(201).json({ mensaje: "Usuario registrado con exito" });
    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(400).json({ error: "Ese correo ya esta registrado" });
        }
        console.error(error);
        res.status(500).json({ error: "Error al registrar el usuario" });
    }
});

// ---------------------------------------------------------
// LOGIN
// Si el correo y password son correctos, devolvemos los datos
// del usuario. El frontend los guarda en localStorage para saber
// quien esta "logueado" (asi no usamos cookies ni sesiones).
// ---------------------------------------------------------
router.post("/login", async (req, res) => {
    const { email, password } = req.body;
    const passwordEncriptado = encriptar(password);

    try {
        const [filas] = await pool.query(
            "SELECT id, nombre, email, foto_perfil FROM usuarios WHERE email = ? AND password = ?",
            [email, passwordEncriptado]
        );

        if (filas.length === 0) {
            return res.status(401).json({ error: "Correo o contrasena incorrectos" });
        }

        res.json({ mensaje: "Inicio de sesion exitoso", usuario: filas[0] });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error al iniciar sesion" });
    }
});

// ---------------------------------------------------------
// OBTENER DATOS DE UN USUARIO POR SU ID
// Se usa en perfil.html para traer sus datos actualizados.
// ---------------------------------------------------------
router.get("/:id", async (req, res) => {
    try {
        const [filas] = await pool.query(
            "SELECT id, nombre, email, foto_perfil FROM usuarios WHERE id = ?",
            [req.params.id]
        );

        if (filas.length === 0) {
            return res.status(404).json({ error: "Usuario no encontrado" });
        }

        res.json(filas[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error al obtener el usuario" });
    }
});

// ---------------------------------------------------------
// SUBIR / CAMBIAR FOTO DE PERFIL
// El frontend envia el usuario_id junto con la imagen (form-data).
// ---------------------------------------------------------
router.post("/foto", upload.single("foto"), async (req, res) => {
    const { usuario_id } = req.body;

    if (!usuario_id) {
        return res.status(400).json({ error: "Falta el usuario_id" });
    }
    if (!req.file) {
        return res.status(400).json({ error: "No se recibio ninguna imagen" });
    }

    const rutaPublica = `/uploads/perfiles/${req.file.filename}`;

    try {
        await pool.query(
            "UPDATE usuarios SET foto_perfil = ? WHERE id = ?",
            [rutaPublica, usuario_id]
        );

        res.json({ mensaje: "Foto de perfil actualizada", foto_perfil: rutaPublica });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error al guardar la foto de perfil" });
    }
});

module.exports = router;
