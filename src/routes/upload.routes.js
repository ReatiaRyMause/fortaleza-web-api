import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { requireAuth, isAdmin } from '../middlewares/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuración de Multer para guardar imágenes en disco
const storage = multer.diskStorage({
  destination: path.join(__dirname, '../uploads'),
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueName + path.extname(file.originalname));
  }
});

const upload = multer({ storage });
const router = express.Router();

// Subida de imagen
router.post(
  '/image',
  requireAuth,
  isAdmin,
  upload.single('image'),
  (req, res) => {
    if (!req.file) {
      return res.status(400).json({ error: 'No se subió ninguna imagen' });
    }

    // ✅ Devolver URL absoluta para evitar problemas con Angular
    res.json({
      url: `${req.protocol}://${req.get('host')}/api/uploads/${req.file.filename}`,
      publicId: req.file.filename
    });
  }
);

export default router;
