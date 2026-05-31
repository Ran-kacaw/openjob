const { nanoid } = require('nanoid');
const pool = require('../db/pool');

const applicationsHandlers = {
  // POST /applications — protected
  create: async (req, res, next) => {
    try {
      const { job_id } = req.body;
      const user_id = req.user.id;

      // Check job exists
      const job = await pool.query('SELECT id FROM jobs WHERE id = $1', [job_id]);
      if (job.rows.length === 0) {
        return res.status(404).json({ status: 'failed', message: 'Job not found' });
      }

      // Check duplicate
      const dup = await pool.query(
        'SELECT id FROM applications WHERE job_id = $1 AND user_id = $2',
        [job_id, user_id]
      );
      if (dup.rows.length > 0) {
        return res.status(400).json({ status: 'failed', message: 'Already applied to this job' });
      }

      const id = `application-${nanoid(16)}`;

      const result = await pool.query(
        `INSERT INTO applications (id, job_id, user_id, status)
         VALUES ($1, $2, $3, 'pending')
         RETURNING id, job_id, user_id, status, created_at, updated_at`,
        [id, job_id, user_id]
      );

      return res.status(201).json({
        status: 'success',
        message: 'Application submitted successfully',
        data: { application: result.rows[0] },
      });
    } catch (err) {
      next(err);
    }
  },

  // GET /applications/user/:id — protected; return 200+empty if none
  getByUser: async (req, res, next) => {
    try {
      const { id } = req.params;
      const result = await pool.query(
        `SELECT a.id, a.job_id, j.title AS job_title,
                a.user_id, a.status, a.created_at, a.updated_at
         FROM applications a
         LEFT JOIN jobs j ON a.job_id = j.id
         WHERE a.user_id = $1
         ORDER BY a.created_at DESC`,
        [id]
      );

      return res.status(200).json({
        status: 'success',
        data: { applications: result.rows },
      });
    } catch (err) {
      next(err);
    }
  },

  // GET /applications/job/:id — protected; return 200+empty if none
  getByJob: async (req, res, next) => {
    try {
      const { id } = req.params;
      const result = await pool.query(
        `SELECT a.id, a.job_id, a.user_id,
                u.name AS applicant_name, u.email AS applicant_email,
                a.status, a.created_at, a.updated_at
         FROM applications a
         LEFT JOIN users u ON a.user_id = u.id
         WHERE a.job_id = $1
         ORDER BY a.created_at DESC`,
        [id]
      );

      return res.status(200).json({
        status: 'success',
        data: { applications: result.rows },
      });
    } catch (err) {
      next(err);
    }
  },

  // PUT /applications/:id — protected (update status)
  update: async (req, res, next) => {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const existing = await pool.query('SELECT * FROM applications WHERE id = $1', [id]);
      if (existing.rows.length === 0) {
        return res.status(404).json({ status: 'failed', message: 'Application not found' });
      }

      const result = await pool.query(
        `UPDATE applications
         SET status = $1, updated_at = current_timestamp
         WHERE id = $2
         RETURNING id, job_id, user_id, status, created_at, updated_at`,
        [status, id]
      );

      return res.status(200).json({
        status: 'success',
        message: 'Application status updated',
        data: { application: result.rows[0] },
      });
    } catch (err) {
      next(err);
    }
  },

  // DELETE /applications/:id — protected
  delete: async (req, res, next) => {
    try {
      const { id } = req.params;

      const existing = await pool.query('SELECT * FROM applications WHERE id = $1', [id]);
      if (existing.rows.length === 0) {
        return res.status(404).json({ status: 'failed', message: 'Application not found' });
      }

      await pool.query('DELETE FROM applications WHERE id = $1', [id]);

      return res.status(200).json({
        status: 'success',
        message: 'Application deleted successfully',
      });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = applicationsHandlers;
