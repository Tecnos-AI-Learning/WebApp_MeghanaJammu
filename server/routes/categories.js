import { Router } from 'express';
import pool from '../db.js';

const router = Router();

// GET /api/categories -> all interest categories
router.get('/', async (req, res) => {
  const [categories] = await pool.query(
    'SELECT id, name, slug, description FROM categories ORDER BY id'
  );
  res.json(categories);
});

// GET /api/categories/:slug/neighborhoods
// -> the category, plus neighborhoods that have at least one spot in it
router.get('/:slug/neighborhoods', async (req, res) => {
  const [categoryRows] = await pool.query(
    'SELECT id, name, slug, description FROM categories WHERE slug = ?',
    [req.params.slug]
  );
  const category = categoryRows[0];
  if (!category) {
    return res.status(404).json({ error: 'Category not found' });
  }

  const [neighborhoods] = await pool.query(
    `SELECT n.id, n.name, n.slug, n.description, n.image_url,
            COUNT(s.id) AS matching_spots
       FROM neighborhoods n
       JOIN spots s ON s.neighborhood_id = n.id
      WHERE s.category_id = ?
      GROUP BY n.id
      ORDER BY matching_spots DESC, n.name`,
    [category.id]
  );

  res.json({ category, neighborhoods });
});

export default router;
