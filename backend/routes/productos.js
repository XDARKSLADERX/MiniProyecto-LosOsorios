// routes/productos.js
const express = require("express");
const router = express.Router();
const pool = require("../db");

// GET /api/productos  (opcional: ?categoria_id=1)
router.get("/", async (req, res) => {
    const { categoria_id } = req.query;

    try {
        let sql = `SELECT p.*, c.nombre AS categoria_nombre
                    FROM productos p
                    JOIN categorias c ON p.categoria_id = c.id`;
        const parametros = [];

        if (categoria_id) {
            sql += " WHERE p.categoria_id = ?";
            parametros.push(categoria_id);
        }

        const [productos] = await pool.query(sql, parametros);
        res.json(productos);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error al obtener los productos" });
    }
});

module.exports = router;
