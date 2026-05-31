const { nanoid } = require('nanoid');
const pool = require('../db/pool');

const jobsHandlers = {
  // GET /jobs — public, query: ?title=&company-name=
  getAll: async (req, res, next) => {
    try {
      const { title, 'company-name': companyName } = req.query;

      let query = `
        SELECT j.id, j.title, j.description, j.location, j.salary,
               j.company_id, c.name AS company_name,
               j.category_id, cat.name AS category_name,
               j.created_at, j.updated_at
        FROM jobs j
        LEFT JOIN companies c ON j.company_id = c.id
        LEFT JOIN categories cat ON j.category_id = cat.id
        WHERE 1=1
      `;
      const params = [];

      if (title) {
        params.push(`%${title}%`);
        query += ` AND j.title ILIKE $${params.length}`;
      }
      if (companyName) {
        params.push(`%${companyName}%`);
        query += ` AND c.name ILIKE $${params.length}`;
      }

      query += ' ORDER BY j.created_at DESC';

      const result = await pool.query(query, params);

      return res.status(200).json({
        status: 'success',
        data: { jobs: result.rows },
      });
    } catch (err) {
      next(err);
    }
  },

  // GET /jobs/:id — public
  getById: async (req, res, next) => {
    try {
      const { id } = req.params;
      const result = await pool.query(
        `SELECT j.id, j.title, j.description, j.location, j.salary,
                j.company_id, c.name AS company_name,
                j.category_id, cat.name AS category_name,
                j.created_at, j.updated_at
         FROM jobs j
         LEFT JOIN companies c ON j.company_id = c.id
         LEFT JOIN categories cat ON j.category_id = cat.id
         WHERE j.id = $1`,
        [id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ status: 'failed', message: 'Job not found' });
      }

      return res.status(200).json({
        status: 'success',
        data: { job: result.rows[0] },
      });
    } catch (err) {
      next(err);
    }
  },

  // GET /jobs/company/:id — public; return 200+empty if none
  getByCompany: async (req, res, next) => {
    try {
      const { id } = req.params;
      const result = await pool.query(
        `SELECT j.id, j.title, j.description, j.location, j.salary,
                j.company_id, c.name AS company_name,
                j.category_id, cat.name AS category_name,
                j.created_at, j.updated_at
         FROM jobs j
         LEFT JOIN companies c ON j.company_id = c.id
         LEFT JOIN categories cat ON j.category_id = cat.id
         WHERE j.company_id = $1
         ORDER BY j.created_at DESC`,
        [id]
      );

      return res.status(200).json({
        status: 'success',
        data: { jobs: result.rows },
      });
    } catch (err) {
      next(err);
    }
  },

  // GET /jobs/category/:id — public; return 200+empty if none
  getByCategory: async (req, res, next) => {
    try {
      const { id } = req.params;
      const result = await pool.query(
        `SELECT j.id, j.title, j.description, j.location, j.salary,
                j.company_id, c.name AS company_name,
                j.category_id, cat.name AS category_name,
                j.created_at, j.updated_at
         FROM jobs j
         LEFT JOIN companies c ON j.company_id = c.id
         LEFT JOIN categories cat ON j.category_id = cat.id
         WHERE j.category_id = $1
         ORDER BY j.created_at DESC`,
        [id]
      );

      return res.status(200).json({
        status: 'success',
        data: { jobs: result.rows },
      });
    } catch (err) {
      next(err);
    }
  },

  // POST /jobs — protected
  create: async (req, res, next) => {
    try {
      const { title, description, location, salary, company_id, category_id } = req.body;
      const id = `job-${nanoid(16)}`;

      const result = await pool.query(
        `INSERT INTO jobs (id, title, description, location, salary, company_id, category_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING id, title, description, location, salary, company_id, category_id, created_at, updated_at`,
        [id, title, description, location, salary, company_id, category_id]
      );

      return res.status(201).json({
        status: 'success',
        message: 'Job created successfully',
        data: { job: result.rows[0] },
      });
    } catch (err) {
      next(err);
    }
  },

  // PUT /jobs/:id — protected (jobUpdateSchema — all optional)
  update: async (req, res, next) => {
    try {
      const { id } = req.params;

      const existing = await pool.query('SELECT * FROM jobs WHERE id = $1', [id]);
      if (existing.rows.length === 0) {
        return res.status(404).json({ status: 'failed', message: 'Job not found' });
      }

      const current = existing.rows[0];
      const title = req.body.title ?? current.title;
      const description = req.body.description ?? current.description;
      const location = req.body.location ?? current.location;
      const salary = req.body.salary ?? current.salary;
      const company_id = req.body.company_id ?? current.company_id;
      const category_id = req.body.category_id ?? current.category_id;

      const result = await pool.query(
        `UPDATE jobs
         SET title = $1, description = $2, location = $3, salary = $4,
             company_id = $5, category_id = $6, updated_at = current_timestamp
         WHERE id = $7
         RETURNING id, title, description, location, salary, company_id, category_id, created_at, updated_at`,
        [title, description, location, salary, company_id, category_id, id]
      );

      return res.status(200).json({
        status: 'success',
        message: 'Job updated successfully',
        data: { job: result.rows[0] },
      });
    } catch (err) {
      next(err);
    }
  },

  // DELETE /jobs/:id — protected
  delete: async (req, res, next) => {
    try {
      const { id } = req.params;

      const existing = await pool.query('SELECT * FROM jobs WHERE id = $1', [id]);
      if (existing.rows.length === 0) {
        return res.status(404).json({ status: 'failed', message: 'Job not found' });
      }

      await pool.query('DELETE FROM jobs WHERE id = $1', [id]);

      return res.status(200).json({
        status: 'success',
        message: 'Job deleted successfully',
      });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = jobsHandlers;
