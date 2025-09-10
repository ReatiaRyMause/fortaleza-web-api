import express from 'express';
import Joi from 'joi';
import Product from '../models/Product.js';
import { requireAuth, isAdmin } from '../middlewares/auth.js';

const router = express.Router();

// ✅ Validación Joi (acepta URLs absolutas y relativas tipo /uploads/...)
const productSchema = Joi.object({
  title: Joi.string().min(2).max(120).required(),
  description: Joi.string().min(2).max(5000).required(),
  price: Joi.number().min(0).required(),
  stock: Joi.number().min(0).required(),
  category: Joi.string().allow(''),
  images: Joi.array()
    .items(
      Joi.object({
        url: Joi.string()
          .pattern(/^https?:\/\/.+|^\/uploads\/.+/) // acepta http(s):// o /uploads/...
          .required(),
        publicId: Joi.string().allow('')
      })
    )
    .default([])
});

// 📌 Obtener productos
router.get('/', async (req, res, next) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 }).limit(50);
    res.json(products);
  } catch (e) {
    next(e);
  }
});

// 📌 Obtener un producto por ID
router.get('/:id', async (req, res, next) => {
  try {
    const p = await Product.findById(req.params.id);
    if (!p) return res.status(404).json({ error: 'Not found' });
    res.json(p);
  } catch (e) {
    next(e);
  }
});

// 📌 Crear producto
router.post('/', requireAuth, isAdmin, async (req, res, next) => {
  try {
    const { value, error } = productSchema.validate(req.body);
    if (error) return res.status(422).json({ error: error.message });

    const product = await Product.create({
      ...value,
      createdBy: req.user.sub
    });

    res.status(201).json(product);
  } catch (e) {
    next(e);
  }
});

// 📌 Actualizar producto
router.put('/:id', requireAuth, isAdmin, async (req, res, next) => {
  try {
    const { value, error } = productSchema.validate(req.body);
    if (error) return res.status(422).json({ error: error.message });

    const updated = await Product.findByIdAndUpdate(req.params.id, value, {
      new: true
    });

    if (!updated) return res.status(404).json({ error: 'Not found' });
    res.json(updated);
  } catch (e) {
    next(e);
  }
});

// 📌 Eliminar producto
router.delete('/:id', requireAuth, isAdmin, async (req, res, next) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

export default router;
