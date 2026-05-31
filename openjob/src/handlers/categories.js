const { nanoid } = require('nanoid');
const pool = require('../db/pool');

const categoriesHandlers = {
  // GET /categories — public
  getAll: async (req, res, next) => {
    try {
      const result = await pool.query(
        'SELECT id, name, created_at, updated_at FROM categories ORDER BY created_at DESC'
      );

      return res.status(200).json({
        status: 'success',
        data: {
          categories: result.rows,
        },
      });
    } catch (err) {
      next(err);
    }
  },

  // GET /categories/:id — public
  getById: async (req, res, next) => {
    try {
      const { id } = req.params;
      const result = await pool.query(
        'SELECT id, name, created_at, updated_at FROM categories WHERE id = $1',
        [id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ status: 'failed', message: 'Category not found' });
      }

      return res.status(200).json({
        status: 'success',
        data: { category: result.rows[0] },
      });
    } catch (err) {
      next(err);
    }
  },

  // POST /categories — protected
  create: async (req, res, next) => {
    try {
      const { name } = req.body;
      const id = `category-${nanoid(16)}`;

      const result = await pool.query(
        'INSERT INTO categories (id, name) VALUES ($1, $2) RETURNING id, name, created_at, updated_at',
        [id, name]
      );

      return res.status(201).json({
        status: 'success',
        message: 'Category created successfully',
        data: { category: result.rows[0] },
      });
    } catch (err) {
      next(err);
    }
  },

  // PUT /categories/:id — protected
  update: async (req, res, next) => {
    try {
      const { id } = req.params;

      const existing = await pool.query('SELECT * FROM categories WHERE id = $1', [id]);
      if (existing.rows.length === 0) {
        return res.status(404).json({ status: 'failed', message: 'Category not found' });
      }

      const name = req.body.name ?? existing.rows[0].name;

      const result = await pool.query(
        'UPDATE categories SET name = $1, updated_at = current_timestamp WHERE id = $2 RETURNING id, name, created_at, updated_at',
        [name, id]
      );

      return res.status(200).json({
        status: 'success',
        message: 'Category updated successfully',
        data: { category: result.rows[0] },
      });
    } catch (err) {
      next(err);
    }
  },

  // DELETE /categories/:id — protected
  delete: async (req, res, next) => {
    try {
      const { id } = req.params;

      const existing = await pool.query('SELECT * FROM categories WHERE id = $1', [id]);
      if (existing.rows.length === 0) {
        return res.status(404).json({ status: 'failed', message: 'Category not found' });
      }

      await pool.query('DELETE FROM categories WHERE id = $1', [id]);

      return res.status(200).json({
        status: 'success',
        message: 'Category deleted successfully',
      });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = categoriesHandlers;
