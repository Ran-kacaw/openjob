const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { nanoid } = require('nanoid');
const pool = require('../db/pool');
require('dotenv').config();

const authHandlers = {
  // POST /users — Register
  register: async (req, res, next) => {
    try {
      const { name, email, password, role = 'user' } = req.body;

      // Check email unique
      const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
      if (existing.rows.length > 0) {
        return res.status(400).json({
          status: 'failed',
          message: 'Email already registered',
        });
      }

      const id = `user-${nanoid(16)}`;
      const hashedPassword = await bcrypt.hash(password, 10);

      const result = await pool.query(
        `INSERT INTO users (id, name, email, password, role)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, name, email, role`,
        [id, name, email, hashedPassword, role]
      );

      return res.status(201).json({
        status: 'success',
        message: 'User registered successfully',
        data: {
          user: result.rows[0],
        },
      });
    } catch (err) {
      next(err);
    }
  },

  // POST /authentications — Login
  login: async (req, res, next) => {
    try {
      const { email, password } = req.body;

      const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
      if (result.rows.length === 0) {
        return res.status(401).json({
          status: 'failed',
          message: 'Invalid email or password',
        });
      }

      const user = result.rows[0];
      const valid = await bcrypt.compare(password, user.password);
      if (!valid) {
        return res.status(401).json({
          status: 'failed',
          message: 'Invalid email or password',
        });
      }

      const accessToken = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        process.env.ACCESS_TOKEN_SECRET,
        { expiresIn: '3h' }
      );

      const refreshToken = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        process.env.REFRESH_TOKEN_SECRET,
        { expiresIn: '7d' }
      );

      await pool.query('INSERT INTO authentications (id, user_id, refresh_token) VALUES ($1, $2, $3)', [`auth-${nanoid(16)}`, user.id, refreshToken]);

      return res.status(201).json({
        status: 'success',
        message: 'Login successful',
        data: {
          accessToken,
          refreshToken,
        },
      });
    } catch (err) {
      next(err);
    }
  },

  // PUT /authentications — Refresh token
  // FIX: check DB first, return 400 if token not in DB (not 401)
  refreshToken: async (req, res, next) => {
    try {
      const { refreshToken } = req.body;

      // Check DB first
      const result = await pool.query(
        'SELECT refresh_token FROM authentications WHERE refresh_token = $1',
        [refreshToken]
      );

      if (result.rows.length === 0) {
        return res.status(400).json({
          status: 'failed',
          message: 'Refresh token not found',
        });
      }

      // Then verify JWT
      let decoded;
      try {
        decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
      } catch (err) {
        return res.status(400).json({
          status: 'failed',
          message: 'Invalid refresh token',
        });
      }

      const accessToken = jwt.sign(
        { id: decoded.id, email: decoded.email, role: decoded.role },
        process.env.ACCESS_TOKEN_SECRET,
        { expiresIn: '3h' }
      );

      return res.status(200).json({
        status: 'success',
        message: 'Access token refreshed',
        data: {
          accessToken,
        },
      });
    } catch (err) {
      next(err);
    }
  },

  // DELETE /authentications — Logout
  // FIX: protected by authenticate middleware; check DB first, return 400 if not found
  logout: async (req, res, next) => {
    try {
      const { refreshToken } = req.body;

      // Check DB first
      const result = await pool.query(
        'SELECT refresh_token FROM authentications WHERE refresh_token = $1',
        [refreshToken]
      );

      if (result.rows.length === 0) {
        return res.status(400).json({
          status: 'failed',
          message: 'Refresh token not found',
        });
      }

      await pool.query('DELETE FROM authentications WHERE refresh_token = $1', [`auth-${nanoid(16)}`, user.id, refreshToken]);

      return res.status(200).json({
        status: 'success',
        message: 'Logout successful',
      });
    } catch (err) {
      next(err);
    }
  },
};

module.exports = authHandlers;
