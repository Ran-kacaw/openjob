const { nanoid } = require('nanoid');
const pool = require('../db/pool');

const bookmarksHandlers = {
  // GET /bookmarks — protected
  getAll: async (req, res, next) => {
    try {
      const user_id = req.user.id;

      const result = await pool.query(
        `SELECT b.id, b.job_id, j.title AS job_title,
                j.location, j.salary, b.user_id, b.created_at
         FROM bookmarks b
         LEFT JOIN jobs j ON b.job_id = j.id
         WHERE b.user_id = $1
         ORDER BY b.created_at DESC`,
        [user_id]
      );

      return res.status(200).json({
        status: 'success',
        data: { bookmarks: result.rows },
      });
    } catch (err) {
      next(err);
    }
  },

  // POST /jobs/:jobId/bookmark — protected
  create: async (req, res, next) => {
    try {
      const { jobId } = req.params;
      const user_id = req.user.id;

      // Check job exists
      const job = await pool.query('SELECT id FROM jobs WHERE id = $1', [jobId]);
      if (job.rows.length === 0) {
        return res.status(404).json({ status: 'failed', message: 'Job not found' });
      }

      // Check duplicate
      const dup = await pool.query(
        'SELECT id FROM bookmarks WHERE job_id = $1 AND user_id = $2',
        [jobId, user_id]
      );
      if (dup.rows.length > 0) {
        return res.status(400).json({ status: 'failed', message: 'Already bookmarked' });
      }

      const id = `bookmark-${nanoid(16)}`;

      const result = await pool.query(
        `INSERT INTO bookmarks (id, job_id, user_id)
         VALUES ($1, $2, $3)
         RETURNING id, job_id, user_id, created_at`,
        [id, jobId, user_id]
      );

      return res.status(201).json({
        status: 'success',
        message: 'Job bookmarked successfully',
        data: { bookmark: result.rows[0] },
      });
    } catch (err) {
      next(err);
    }
  },

  // DELETE /jobs/:jobId/bookmark — protected
  delete: async (req, res, next) => {
    try {
      const { jobId } = req.params;
      const user_id = req.user.id;

      const existing = await pool.query(
        'SELECT id FROM bookmarks WHERE job_id = $1 AND user_id = $2',
        [jobId, user_id]
      );
      if (existing.rows.length === 0) {
        return res.status(404).json({ status: 'failed', message: 'Bookmark not found' });
      }

      await pool.query(
        'DELETE FROM bookmarks WHERE job_id = $1 AND user_id = $2',
        [jobId, user_id]
      );

      return res.status(200).json({
        status: 'success',
        message: 'Bookmark removed successfully',
      });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = bookmarksHandlers;
