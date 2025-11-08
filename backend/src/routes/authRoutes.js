const express = require('express');
const cookieParser = require('cookie-parser');
const { body, validationResult } = require('express-validator');
const { authRequired } = require('../middleware/auth');
const { findUserByEmail, createUser, verifyCredentials, signToken, findUserById } = require('../services/userService');

const router = express.Router();
router.use(cookieParser());

router.get('/me', authRequired, async (req, res) => {
  const me = await findUserById(req.user.id);
  return res.json({ user: me });
});

router.post(
  '/register',
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Nombre inválido'),
  body('email').isEmail().withMessage('Email inválido').normalizeEmail(),
  body('password').isLength({ min: 6, max: 72 }).withMessage('Password mínimo 6 caracteres'),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { name, email, password } = req.body;
    const exists = await findUserByEmail(email);
    if (exists) return res.status(409).json({ error: 'El email ya está registrado' });
    const user = await createUser({ name, email, password });
    const token = signToken(user);
    res.cookie('token', token, { httpOnly: true, sameSite: 'lax', secure: false, maxAge: 7*24*60*60*1000 });
    return res.status(201).json({ user, token });
  }
);

router.post(
  '/login',
  body('email').isEmail().normalizeEmail(),
  body('password').isString().isLength({ min: 1 }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { email, password } = req.body;
    const user = await verifyCredentials(email, password);
    if (!user) return res.status(401).json({ error: 'Credenciales inválidas' });
    const token = signToken(user);
    res.cookie('token', token, { httpOnly: true, sameSite: 'lax', secure: false, maxAge: 7*24*60*60*1000 });
    return res.json({ user, token });
  }
);

router.post('/logout', (req, res) => {
  res.clearCookie('token');
  return res.json({ success: true });
});

module.exports = router;

