// middleware/upload.js
// Configuracion de Multer para guardar las fotos de perfil
// dentro de la carpeta backend/uploads/perfiles

const multer = require("multer");
const path = require("path");

const almacenamiento = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, path.join(__dirname, "..", "uploads", "perfiles"));
    },
    filename: function (req, file, cb) {
        // nombre del archivo: fecha actual + extension original
        // (asi dos fotos nunca se sobrescriben entre si)
        const extension = path.extname(file.originalname);
        const nombreArchivo = `foto_${Date.now()}${extension}`;
        cb(null, nombreArchivo);
    }
});

const upload = multer({
    storage: almacenamiento,
    limits: { fileSize: 2 * 1024 * 1024 } // maximo 2MB
});

module.exports = upload;
