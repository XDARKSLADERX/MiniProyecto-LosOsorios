// routes/carrito.js
const express = require("express");
const router = express.Router();
const pool = require("../db");

// ---------------------------------------------------------
// AGREGAR UN PRODUCTO AL CARRITO
// Si el producto ya esta en el carrito de ese usuario, simplemente
// le sumamos 1 a la cantidad en vez de crear una fila nueva.
// ---------------------------------------------------------
router.post("/", async (req, res) => {
    const { usuario_id, producto_id } = req.body;

    if (!usuario_id || !producto_id) {
        return res.status(400).json({ error: "Faltan datos para agregar al carrito" });
    }

    try {
        const [existente] = await pool.query(
            "SELECT * FROM carrito WHERE usuario_id = ? AND producto_id = ?",
            [usuario_id, producto_id]
        );

        if (existente.length > 0) {
            await pool.query(
                "UPDATE carrito SET cantidad = cantidad + 1 WHERE id = ?",
                [existente[0].id]
            );
        } else {
            await pool.query(
                "INSERT INTO carrito (usuario_id, producto_id, cantidad) VALUES (?, ?, 1)",
                [usuario_id, producto_id]
            );
        }

        res.status(201).json({ mensaje: "Producto agregado al carrito" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error al agregar al carrito" });
    }
});

// ---------------------------------------------------------
// VER EL CARRITO DE UN USUARIO
// Ejemplo: GET /api/carrito/mio?usuario_id=3
// ---------------------------------------------------------
router.get("/mio", async (req, res) => {
    const { usuario_id } = req.query;

    if (!usuario_id) {
        return res.status(400).json({ error: "Falta el usuario_id" });
    }

    try {
        const [items] = await pool.query(
            `SELECT c.id, c.cantidad, p.id AS producto_id, p.nombre, p.precio
             FROM carrito c
             JOIN productos p ON c.producto_id = p.id
             WHERE c.usuario_id = ?
             ORDER BY c.fecha DESC`,
            [usuario_id]
        );

        res.json(items);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error al obtener el carrito" });
    }
});

// ---------------------------------------------------------
// CAMBIAR LA CANTIDAD DE UN PRODUCTO EN EL CARRITO
// ---------------------------------------------------------
router.put("/:id", async (req, res) => {
    const { cantidad } = req.body;

    if (!cantidad || cantidad < 1) {
        return res.status(400).json({ error: "La cantidad debe ser al menos 1" });
    }

    try {
        await pool.query("UPDATE carrito SET cantidad = ? WHERE id = ?", [cantidad, req.params.id]);
        res.json({ mensaje: "Cantidad actualizada" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error al actualizar la cantidad" });
    }
});

// ---------------------------------------------------------
// ELIMINAR UN PRODUCTO DEL CARRITO
// ---------------------------------------------------------
router.delete("/:id", async (req, res) => {
    try {
        await pool.query("DELETE FROM carrito WHERE id = ?", [req.params.id]);
        res.json({ mensaje: "Producto eliminado del carrito" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error al eliminar del carrito" });
    }
});

module.exports = router;
