const pool = require('../db/pool');

const profileHandlers = {
  // GET /profile — protected
  getProfile: async (req, res, next) => {
    try {
      const { id } = req.user;

      const result = await pool.query(
        'SELECT id, name, email, role, created_at, updated_at FROM users WHERE id = $1',
        [id]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({ status: 'failed', message: 'User not found' });
      }

      return res.status(200).json({
        status: 'success',
        data: { user: result.rows[0] },
      });
    } catch (err) {
      next(err);
    }
  },

  // GET /profile/applications — protected
  getApplications: async (req, res, next) => {
    try {
      const { id } = req.user;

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

  // GET /profile/bookmarks — protected
  getBookmarks: async (req, res, next) => {
    try {
      const { id } = req.user;

      const result = await pool.query(
        `SELECT b.id, b.job_id, j.title AS job_title,
                j.location, j.salary, b.user_id, b.created_at
         FROM bookmarks b
         LEFT JOIN jobs j ON b.job_id = j.id
         WHERE b.user_id = $1
         ORDER BY b.created_at DESC`,
        [id]
      );

      return res.status(200).json({
        status: 'success',
        data: { bookmarks: result.rows },
      });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = profileHandlers;
