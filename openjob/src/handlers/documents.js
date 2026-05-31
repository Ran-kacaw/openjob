const { nanoid } = require('nanoid');
const pool = require('../db/pool');

const documentsHandlers = {
  // POST /documents — protected
  create: async (req, res, next) => {
    try {
      const { title, url } = req.body;
      const user_id = req.user.id;
      const id = `document-${nanoid(16)}`;

      const result = await pool.query(
        `INSERT INTO documents (id, user_id, title, url)
         VALUES ($1, $2, $3, $4)
         RETURNING id, user_id, title, url, created_at, updated_at`,
        [id, user_id, title, url]
      );

      return res.status(201).json({
        status: 'success',
        message: 'Document added successfully',
        data: { document: result.rows[0] },
      });
    } catch (err) {
      next(err);
    }
  },

  // DELETE /documents/:id — protected
  delete: async (req, res, next) => {
    try {
      const { id } = req.params;
      const user_id = req.user.id;

      const existing = await pool.query('SELECT * FROM documents WHERE id = $1', [id]);
      if (existing.rows.length === 0) {
        return res.status(404).json({ status: 'failed', message: 'Document not found' });
      }
      if (existing.rows[0].user_id !== user_id) {
        return res.status(403).json({ status: 'failed', message: 'Forbidden: not your document' });
      }

      await pool.query('DELETE FROM documents WHERE id = $1', [id]);

      return res.status(200).json({
        status: 'success',
        message: 'Document deleted successfully',
      });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = documentsHandlers;
