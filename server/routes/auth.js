import { Router } from 'express';
import bcrypt from 'bcrypt';
import { rateLimit } from 'express-rate-limit';
import pool from '../db.js';
import { signToken, requireAuth } from '../middleware/auth.js';

const router = Router();

const SALT_ROUNDS = 10;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Used when a login email doesn't exist, so the response takes as long as
// a real password check and timing doesn't reveal which emails are registered.
const DUMMY_HASH = bcrypt.hashSync('timing-safe-dummy-password', SALT_ROUNDS);

// Stops password guessing: after 10 failed tries from one address, more tries get a 429
// until the 15 minutes are over. Login and register share the count.
const limitFailedTries = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  message: { error: 'Too many failed tries. Please wait 15 minutes and try again.' },
});

function cleanEmail(value) {
  return typeof value === 'string' ? value.trim().toLowerCase() : '';
}

// Only these fields are ever sent to the client (never password_hash).
function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email };
}

// POST /api/auth/register  { name, email, password } -> 201 { token, user }
router.post('/register', limitFailedTries, async (req, res) => {
  const body = req.body || {};
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = cleanEmail(body.email);
  const password = typeof body.password === 'string' ? body.password : '';

  if (!name || name.length > 100) {
    return res.status(400).json({ error: 'Please enter your name (up to 100 characters)' });
  }
  if (!EMAIL_PATTERN.test(email) || email.length > 255) {
    return res.status(400).json({ error: 'Please enter a valid email address' });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters' });
  }
  // bcrypt only uses the first 72 bytes of a password. A Japanese character takes 3 bytes.
  if (Buffer.byteLength(password) > 72) {
    return res.status(400).json({
      error: 'Password is too long. Use up to 72 English letters and numbers, or up to 24 Japanese characters',
    });
  }

  const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
  if (existing.length > 0) {
    return res.status(409).json({ error: 'An account with this email already exists' });
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  let result;
  try {
    [result] = await pool.query(
      'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
      [name, email, passwordHash]
    );
  } catch (err) {
    // Two sign-ups with the same email at the same moment
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }
    throw err;
  }

  const user = { id: result.insertId, name, email };
  res.status(201).json({ token: signToken(user), user: publicUser(user) });
});

// POST /api/auth/login  { email, password } -> 200 { token, user }
router.post('/login', limitFailedTries, async (req, res) => {
  const body = req.body || {};
  const email = cleanEmail(body.email);
  const password = typeof body.password === 'string' ? body.password : '';

  if (!email || !password) {
    return res.status(400).json({ error: 'Please enter your email and password' });
  }

  const [rows] = await pool.query(
    'SELECT id, name, email, password_hash FROM users WHERE email = ?',
    [email]
  );
  const user = rows[0];
  // Always run bcrypt, even for an unknown email (see DUMMY_HASH above).
  const hashMatches = await bcrypt.compare(password, user ? user.password_hash : DUMMY_HASH);
  const passwordOk = Boolean(user) && hashMatches;

  // Same message for "no such email" and "wrong password"
  if (!passwordOk) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  res.json({ token: signToken(user), user: publicUser(user) });
});

// GET /api/auth/me  (login required) -> { user }
router.get('/me', requireAuth, async (req, res) => {
  const [rows] = await pool.query('SELECT id, name, email FROM users WHERE id = ?', [req.user.id]);
  if (!rows[0]) {
    return res.status(401).json({ error: 'Account not found, please log in again' });
  }
  res.json({ user: publicUser(rows[0]) });
});

export default router;
