// routes/categorias.js
const express = require("express");
const router = express.Router();
const pool = require("../db");

// GET /api/categorias
router.get("/", async (req, res) => {
    try {
        const [categorias] = await pool.query("SELECT * FROM categorias");
        res.json(categorias);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error al obtener las categorias" });
    }
});

module.exports = router;
