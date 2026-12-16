import { Router } from 'express';
import pool from '../db.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// Every saved-spots route needs a logged-in user.
router.use(requireAuth);

function parseSpotId(value) {
  const id = Number(value);
  return /^\d+$/.test(value) && Number.isSafeInteger(id) ? id : null;
}

// GET /api/saved -> the logged-in user's saved spots, newest first
router.get('/', async (req, res) => {
  const [spots] = await pool.query(
    `SELECT s.id, s.name, s.short_description, s.budget_text, s.image_url,
            c.name AS category_name, c.slug AS category_slug,
            n.name AS neighborhood_name, n.slug AS neighborhood_slug,
            ss.saved_at
       FROM saved_spots ss
       JOIN spots s ON s.id = ss.spot_id
       JOIN categories c ON c.id = s.category_id
       JOIN neighborhoods n ON n.id = s.neighborhood_id
      WHERE ss.user_id = ?
      ORDER BY ss.saved_at DESC, s.id DESC`,
    [req.user.id]
  );
  res.json(spots);
});

// POST /api/saved/:spotId -> save a spot (saving twice is fine)
router.post('/:spotId', async (req, res) => {
  const spotId = parseSpotId(req.params.spotId);
  if (spotId === null) {
    return res.status(400).json({ error: 'Invalid spot id' });
  }

  const [spotRows] = await pool.query('SELECT id FROM spots WHERE id = ?', [spotId]);
  if (spotRows.length === 0) {
    return res.status(404).json({ error: 'Spot not found' });
  }

  const [result] = await pool.query(
    'INSERT IGNORE INTO saved_spots (user_id, spot_id) VALUES (?, ?)',
    [req.user.id, spotId]
  );
  // 201 when newly saved, 200 when it was already saved
  res.status(result.affectedRows === 1 ? 201 : 200).json({ spot_id: spotId, saved: true });
});

// DELETE /api/saved/:spotId -> remove a saved spot (fine if it wasn't saved)
router.delete('/:spotId', async (req, res) => {
  const spotId = parseSpotId(req.params.spotId);
  if (spotId === null) {
    return res.status(400).json({ error: 'Invalid spot id' });
  }

  await pool.query('DELETE FROM saved_spots WHERE user_id = ? AND spot_id = ?', [req.user.id, spotId]);
  res.json({ spot_id: spotId, saved: false });
});

export default router;
