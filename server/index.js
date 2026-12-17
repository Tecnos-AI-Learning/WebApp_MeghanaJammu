import './env.js'; // must stay first: loads server/.env before db.js reads it
import express from 'express';
import cors from 'cors';
import pool from './db.js';
import categoriesRouter from './routes/categories.js';
import neighborhoodsRouter from './routes/neighborhoods.js';
import spotsRouter from './routes/spots.js';
import authRouter from './routes/auth.js';
import savedRouter from './routes/saved.js';

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is missing. Copy .env.example to .env and set it.');
  process.exit(1);
}
// The example value is public in git, so anyone could use it to create a valid login token.
if (process.env.JWT_SECRET === 'replace_with_a_long_random_string') {
  console.error('JWT_SECRET is still the example value. Set a long random string in .env.');
  process.exit(1);
}

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());

// Health check: confirms the server is up and can reach MySQL.
app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', db: 'ok' });
  } catch (err) {
    console.error('Health check: database error:', err.message || err.code);
    res.status(503).json({ error: 'Database unreachable', status: 'error', db: 'unreachable' });
  }
});

// Public read endpoints (no login needed)
app.use('/api/categories', categoriesRouter);
app.use('/api/neighborhoods', neighborhoodsRouter);
app.use('/api/spots', spotsRouter);

// Register, login, current user
app.use('/api/auth', authRouter);

// Saved spots (login required)
app.use('/api/saved', savedRouter);

// Unknown /api paths
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Error handler. Server errors (500) are logged and get a plain message;
// client errors (4xx, e.g. a broken JSON body) are not logged.
app.use((err, req, res, next) => {
  const status = err.status >= 400 && err.status < 500 ? err.status : 500;
  if (status === 500) {
    console.error(err);
    return res.status(500).json({ error: 'Something went wrong' });
  }
  const message = err.type === 'entity.parse.failed' ? 'Request body is not valid JSON' : err.message;
  res.status(status).json({ error: message });
});

// 'localhost' means that only this computer can reach the server.
// Express 5 also calls this callback when listening fails (e.g. port in use).
app.listen(PORT, 'localhost', (err) => {
  if (err) {
    console.error(`Could not start the server on port ${PORT}: ${err.message}`);
    process.exit(1);
  }
  console.log(`Server running at http://localhost:${PORT}`);
});
