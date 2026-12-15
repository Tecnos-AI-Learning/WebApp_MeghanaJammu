import { Router } from 'express';
import pool from '../db.js';

const router = Router();

// GET /api/neighborhoods/:slug?category=<category-slug>
// -> the neighborhood and its spots (card fields only).
// With ?category=, spots in that category are listed first.
router.get('/:slug', async (req, res) => {
  const [neighborhoodRows] = await pool.query(
    'SELECT id, name, slug, description, image_url FROM neighborhoods WHERE slug = ?',
    [req.params.slug]
  );
  const neighborhood = neighborhoodRows[0];
  if (!neighborhood) {
    return res.status(404).json({ error: 'Neighborhood not found' });
  }

  // When no category is given, (c.slug = NULL) is NULL for every row,
  // so the ordering falls through to the spot name.
  const categorySlug = typeof req.query.category === 'string' ? req.query.category : null;

  const [spots] = await pool.query(
    `SELECT s.id, s.name, s.short_description, s.budget_text, s.image_url,
            c.name AS category_name, c.slug AS category_slug
       FROM spots s
       JOIN categories c ON c.id = s.category_id
      WHERE s.neighborhood_id = ?
      ORDER BY (c.slug = ?) DESC, s.name`,
    [neighborhood.id, categorySlug]
  );

  res.json({ neighborhood, spots });
});

export default router;
