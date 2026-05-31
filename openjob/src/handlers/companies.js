const { nanoid } = require('nanoid');
const pool = require('../db/pool');

const companiesHandlers = {
  // GET /companies — public
  getAll: async (req, res, next) => {
    try {
      const result = await pool.query(
        `SELECT c.id, c.name, c.location, c.description, c.owner_id,
                u.name AS owner_name, c.created_at, c.updated_at
         FROM companies c
         LEFT JOIN users u ON c.owner_id = u.id
         ORDER BY c.created_at DESC`
      );

      return res.status(200).json({
        status: 'success',
        data: {
          companies: result.rows,
        },
      });
    } catch (err) {
      next(err);
    }
  },

  // GET /companies/:id — public
  getById: async (req, res, next) => {
    try {
      const { id } = req.params;
      const result = await pool.query(
        `SELECT c.id, c.name, c.location, c.description, c.owner_id,
                u.name AS owner_name, c.created_at, c.updated_at
         FROM companies c
         LEFT JOIN users u ON c.owner_id = u.id
         WHERE c.id = $1`,
        [id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({
          status: 'failed',
          message: 'Company not found',
        });
      }

      return res.status(200).json({
        status: 'success',
        data: {
          company: result.rows[0],
        },
      });
    } catch (err) {
      next(err);
    }
  },

  // POST /companies — protected
  create: async (req, res, next) => {
    try {
      const { name, location, description } = req.body;
      const owner_id = req.user.id;

      const id = `company-${nanoid(16)}`;

      const result = await pool.query(
        `INSERT INTO companies (id, name, location, description, owner_id)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, name, location, description, owner_id, created_at, updated_at`,
        [id, name, location, description, owner_id]
      );

      return res.status(201).json({
        status: 'success',
        message: 'Company created successfully',
        data: {
          company: result.rows[0],
        },
      });
    } catch (err) {
      next(err);
    }
  },

  // PUT /companies/:id — protected
  update: async (req, res, next) => {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      // Check exists & ownership
      const existing = await pool.query('SELECT * FROM companies WHERE id = $1', [id]);
      if (existing.rows.length === 0) {
        return res.status(404).json({ status: 'failed', message: 'Company not found' });
      }
      if (existing.rows[0].owner_id !== userId) {
        return res.status(403).json({ status: 'failed', message: 'Forbidden: not your company' });
      }

      const current = existing.rows[0];
      const name = req.body.name ?? current.name;
      const location = req.body.location ?? current.location;
      const description = req.body.description ?? current.description;

      const result = await pool.query(
        `UPDATE companies
         SET name = $1, location = $2, description = $3, updated_at = current_timestamp
         WHERE id = $4
         RETURNING id, name, location, description, owner_id, created_at, updated_at`,
        [name, location, description, id]
      );

      return res.status(200).json({
        status: 'success',
        message: 'Company updated successfully',
        data: {
          company: result.rows[0],
        },
      });
    } catch (err) {
      next(err);
    }
  },

  // DELETE /companies/:id — protected
  delete: async (req, res, next) => {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      const existing = await pool.query('SELECT * FROM companies WHERE id = $1', [id]);
      if (existing.rows.length === 0) {
        return res.status(404).json({ status: 'failed', message: 'Company not found' });
      }
      if (existing.rows[0].owner_id !== userId) {
        return res.status(403).json({ status: 'failed', message: 'Forbidden: not your company' });
      }

      await pool.query('DELETE FROM companies WHERE id = $1', [id]);

      return res.status(200).json({
        status: 'success',
        message: 'Company deleted successfully',
      });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = companiesHandlers;
