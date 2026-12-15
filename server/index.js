import 'dotenv/config'; // loads server/.env before anything else reads process.env
import express from 'express';
import cors from 'cors';
import pool from './db.js';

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
    console.error('Health check: database error:', err.message);
    res.status(503).json({ status: 'error', db: 'unreachable' });
  }
});

// Routes are mounted here in later steps, e.g.:
// app.use('/api/categories', categoriesRouter);

// Unknown /api paths
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// Error handler: log the details, send a plain message to the client.
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.status ? err.message : 'Something went wrong' });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
