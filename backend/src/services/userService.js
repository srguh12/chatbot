const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getPool } = require('../config/db');
const { JWT_SECRET } = require('../middleware/auth');

async function findUserByEmail(email) {
  const pool = getPool();
  const [rows] = await pool.query('SELECT id, name, email, password_hash, is_admin, created_at, updated_at FROM users WHERE email = ?', [email]);
  return rows[0] || null;
}

async function findUserById(id) {
  const pool = getPool();
  const [rows] = await pool.query('SELECT id, name, email, is_admin, created_at, updated_at FROM users WHERE id = ?', [id]);
  return rows[0] || null;
}

async function listUsers() {
  const pool = getPool();
  const [rows] = await pool.query('SELECT id, name, email, is_admin, created_at, updated_at FROM users ORDER BY id DESC');
  return rows;
}

async function createUser({ name, email, password, is_admin = 0 }) {
  const pool = getPool();
  const hash = await bcrypt.hash(password, 10);
  const [result] = await pool.query(
    'INSERT INTO users (name, email, password_hash, is_admin) VALUES (?, ?, ?, ?)',
    [name, email, hash, is_admin ? 1 : 0]
  );
  return findUserById(result.insertId);
}

async function updateUser(id, { name, email, password, is_admin }) {
  const pool = getPool();
  const fields = [];
  const values = [];
  if (name !== undefined) { fields.push('name = ?'); values.push(name); }
  if (email !== undefined) { fields.push('email = ?'); values.push(email); }
  if (typeof is_admin === 'number') { fields.push('is_admin = ?'); values.push(is_admin ? 1 : 0); }
  if (password) {
    const hash = await bcrypt.hash(password, 10);
    fields.push('password_hash = ?');
    values.push(hash);
  }
  if (!fields.length) return findUserById(id);
  values.push(id);
  await pool.query(`UPDATE users SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, values);
  return findUserById(id);
}

async function deleteUser(id) {
  const pool = getPool();
  await pool.query('DELETE FROM users WHERE id = ?', [id]);
  return { success: true };
}

function signToken(user) {
  const payload = { id: user.id, email: user.email, is_admin: !!user.is_admin, name: user.name };
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });
}

async function verifyCredentials(email, password) {
  const pool = getPool();
  const [rows] = await pool.query('SELECT id, name, email, password_hash, is_admin FROM users WHERE email = ?', [email]);
  const user = rows[0];
  if (!user) return null;
  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) return null;
  return { id: user.id, name: user.name, email: user.email, is_admin: user.is_admin };
}

module.exports = {
  listUsers,
  findUserById,
  findUserByEmail,
  createUser,
  updateUser,
  deleteUser,
  verifyCredentials,
  signToken
};

