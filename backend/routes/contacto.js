// routes/contacto.js
const express = require("express");
const router = express.Router();
const pool = require("../db");

// POST /api/contacto
router.post("/", async (req, res) => {
    const { nombre, email, mensaje } = req.body;

    if (!nombre || !email || !mensaje) {
        return res.status(400).json({ error: "Todos los campos son obligatorios" });
    }

    try {
        await pool.query(
            "INSERT INTO mensajes_contacto (nombre, email, mensaje) VALUES (?, ?, ?)",
            [nombre, email, mensaje]
        );

        res.status(201).json({ mensaje: "Gracias por tu mensaje, te responderemos pronto" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error al enviar el mensaje" });
    }
});

module.exports = router;
