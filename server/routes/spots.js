import { Router } from 'express';
import pool from '../db.js';

const router = Router();

// GET /api/spots/:id -> full spot details with its neighborhood and category
router.get('/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!/^\d+$/.test(req.params.id) || !Number.isSafeInteger(id)) {
    return res.status(400).json({ error: 'Invalid spot id' });
  }

  const [rows] = await pool.query(
    `SELECT s.id, s.name, s.short_description, s.description, s.address,
            s.nearest_station, s.opening_hours, s.best_time_to_visit,
            s.budget_text, s.image_url,
            n.name AS neighborhood_name, n.slug AS neighborhood_slug,
            c.name AS category_name, c.slug AS category_slug
       FROM spots s
       JOIN neighborhoods n ON n.id = s.neighborhood_id
       JOIN categories c ON c.id = s.category_id
      WHERE s.id = ?`,
    [id]
  );

  const spot = rows[0];
  if (!spot) {
    return res.status(404).json({ error: 'Spot not found' });
  }
  res.json(spot);
});

export default router;
