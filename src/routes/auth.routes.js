import express from 'express';
import Joi from 'joi';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const router = express.Router();

const authSchema = Joi.object({
  name: Joi.string().min(2).max(60),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).max(128).required()
});

router.post('/register', async (req, res, next) => {
  try {
    const { value, error } = authSchema.validate(req.body);
    if (error) return res.status(422).json({ error: error.message });
    const exists = await User.findOne({ email: value.email });
    if (exists) return res.status(409).json({ error: 'Email already in use' });
    const user = await User.create({ name: value.name || 'User', email: value.email, password: value.password });
    res.status(201).json({ id: user._id, email: user.email });
  } catch (e) { next(e); }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(422).json({ error: 'Email and password required' });
    const user = await User.findOne({ email }).select('+password');
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });
    const ok = await user.compare(password);
    if (!ok) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ sub: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '2h' });
    res.cookie('token', token, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      signed: true,
      maxAge: 2 * 60 * 60 * 1000
    });
    res.json({ id: user._id, email: user.email, role: user.role });
  } catch (e) { next(e); }
});

router.post('/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ ok: true });
});

export default router;
