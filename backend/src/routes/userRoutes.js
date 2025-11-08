const express = require('express');
const cookieParser = require('cookie-parser');
const { body, validationResult, param } = require('express-validator');
const { authRequired, adminOnly } = require('../middleware/auth');
const { listUsers, findUserById, updateUser, deleteUser } = require('../services/userService');

const router = express.Router();
router.use(cookieParser());

// Listado de usuarios (admin)
router.get('/', authRequired, adminOnly, async (_req, res) => {
  const users = await listUsers();
  return res.json({ users });
});

// Obtener un usuario (propietario o admin)
router.get('/:id', authRequired, param('id').isInt(), async (req, res) => {
  const id = Number(req.params.id);
  if (!req.user.is_admin && req.user.id !== id) return res.status(403).json({ error: 'Sin permiso' });
  const user = await findUserById(id);
  if (!user) return res.status(404).json({ error: 'No encontrado' });
  return res.json({ user });
});

// Actualizar usuario (propietario o admin)
router.put(
  '/:id',
  authRequired,
  param('id').isInt(),
  body('name').optional().isLength({ min: 2, max: 100 }),
  body('email').optional().isEmail().normalizeEmail(),
  body('password').optional().isLength({ min: 6, max: 72 }),
  body('is_admin').optional().isInt({ min: 0, max: 1 }),
  async (req, res) => {
    const id = Number(req.params.id);
    if (!req.user.is_admin && req.user.id !== id) return res.status(403).json({ error: 'Sin permiso' });
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const updated = await updateUser(id, req.body);
    return res.json({ user: updated });
  }
);

// Borrar usuario (propietario o admin)
router.delete('/:id', authRequired, param('id').isInt(), async (req, res) => {
  const id = Number(req.params.id);
  if (!req.user.is_admin && req.user.id !== id) return res.status(403).json({ error: 'Sin permiso' });
  await deleteUser(id);
  return res.json({ success: true });
});

module.exports = router;

