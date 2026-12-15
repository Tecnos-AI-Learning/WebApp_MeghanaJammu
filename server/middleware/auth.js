import jwt from 'jsonwebtoken';
import pool from '../db.js';

// Creates a login token for a user. Payload: { id, email }.
export function signToken(user) {
  return jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

// Protects a route: needs "Authorization: Bearer <token>".
// On success sets req.user = { id, email }; otherwise responds 401.
export async function requireAuth(req, res, next) {
  const header = req.get('Authorization') || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return res.status(401).json({ error: 'Login required' });
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    return res.status(401).json({ error: 'Invalid or expired login, please log in again' });
  }

  // The account must still exist and match the token. After a database
  // reset, ids are reused, so an old token's id could point at someone else.
  const [rows] = await pool.query('SELECT id, email FROM users WHERE id = ?', [payload.id]);
  const user = rows[0];
  if (!user || user.email !== payload.email) {
    return res.status(401).json({ error: 'Account not found, please log in again' });
  }

  req.user = { id: user.id, email: user.email };
  next();
}
