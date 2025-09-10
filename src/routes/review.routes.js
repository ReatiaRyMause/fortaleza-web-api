import express from 'express';
import Joi from 'joi';
import DOMPurify from 'isomorphic-dompurify';
import Review from '../models/Review.js';
import { requireAuth } from '../middlewares/auth.js';

const router = express.Router();

router.get('/product/:productId', async (req, res, next) => {
  try {
    const items = await Review.find({ product: req.params.productId }).sort({ createdAt: -1 });
    res.json(items);
  } catch (e) { next(e); }
});

const reviewSchema = Joi.object({
  rating: Joi.number().min(1).max(5).required(),
  comment: Joi.string().min(2).max(2000).required()
});

router.post('/product/:productId', requireAuth, async (req, res, next) => {
  try {
    const { value, error } = reviewSchema.validate(req.body);
    if (error) return res.status(422).json({ error: error.message });
    const sanitized = DOMPurify.sanitize(value.comment);
    const review = await Review.create({ product: req.params.productId, user: req.user.sub, rating: value.rating, comment: sanitized });
    res.status(201).json(review);
  } catch (e) { next(e); }
});

export default router;
