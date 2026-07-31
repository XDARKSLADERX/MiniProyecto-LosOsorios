// routes/personalizaciones.js
const express = require("express");
const router = express.Router();
const pool = require("../db");

// ---------------------------------------------------------
// CREAR UN OSITO PERSONALIZADO
// El frontend manda el usuario_id (lo saca de localStorage)
// ---------------------------------------------------------
router.post("/", async (req, res) => {
    const { usuario_id, nombre_osito, color_pelaje, color_ropa, accesorio, mensaje } = req.body;

    if (!usuario_id) {
        return res.status(400).json({ error: "Debes iniciar sesion para guardar tu osito" });
    }
    if (!nombre_osito) {
        return res.status(400).json({ error: "El nombre del osito es obligatorio" });
    }

    try {
        await pool.query(
            `INSERT INTO personalizaciones
             (usuario_id, nombre_osito, color_pelaje, color_ropa, accesorio, mensaje)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [usuario_id, nombre_osito, color_pelaje, color_ropa, accesorio, mensaje]
        );

        res.status(201).json({ mensaje: "Tu osito personalizado fue guardado con exito" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error al guardar el osito personalizado" });
    }
});

// ---------------------------------------------------------
// LISTAR LOS OSITOS DE UN USUARIO
// Ejemplo: GET /api/personalizaciones/mias?usuario_id=3
// ---------------------------------------------------------
router.get("/mias", async (req, res) => {
    const { usuario_id } = req.query;

    if (!usuario_id) {
        return res.status(400).json({ error: "Falta el usuario_id" });
    }

    try {
        const [ositos] = await pool.query(
            "SELECT * FROM personalizaciones WHERE usuario_id = ? ORDER BY fecha DESC",
            [usuario_id]
        );

        res.json(ositos);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error al obtener tus ositos" });
    }
});

// ---------------------------------------------------------
// EDITAR UN OSITO PERSONALIZADO
// Se verifica que el osito sea del mismo usuario antes de editarlo.
// ---------------------------------------------------------
router.put("/:id", async (req, res) => {
    const { usuario_id, nombre_osito, color_pelaje, color_ropa, accesorio, mensaje } = req.body;

    if (!usuario_id) {
        return res.status(400).json({ error: "Falta el usuario_id" });
    }

    try {
        const [filas] = await pool.query(
            "SELECT * FROM personalizaciones WHERE id = ? AND usuario_id = ?",
            [req.params.id, usuario_id]
        );

        if (filas.length === 0) {
            return res.status(404).json({ error: "No se encontro ese osito" });
        }

        await pool.query(
            `UPDATE personalizaciones
             SET nombre_osito = ?, color_pelaje = ?, color_ropa = ?, accesorio = ?, mensaje = ?
             WHERE id = ?`,
            [nombre_osito, color_pelaje, color_ropa, accesorio, mensaje, req.params.id]
        );

        res.json({ mensaje: "Osito actualizado con exito" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error al actualizar el osito" });
    }
});

// ---------------------------------------------------------
// ELIMINAR UN OSITO PERSONALIZADO
// Ejemplo: DELETE /api/personalizaciones/5?usuario_id=3
// ---------------------------------------------------------
router.delete("/:id", async (req, res) => {
    const { usuario_id } = req.query;

    if (!usuario_id) {
        return res.status(400).json({ error: "Falta el usuario_id" });
    }

    try {
        const [filas] = await pool.query(
            "SELECT * FROM personalizaciones WHERE id = ? AND usuario_id = ?",
            [req.params.id, usuario_id]
        );

        if (filas.length === 0) {
            return res.status(404).json({ error: "No se encontro ese osito" });
        }

        await pool.query("DELETE FROM personalizaciones WHERE id = ?", [req.params.id]);
        res.json({ mensaje: "Osito eliminado con exito" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error al eliminar el osito" });
    }
});

module.exports = router;
