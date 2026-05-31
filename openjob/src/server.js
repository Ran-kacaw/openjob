require('dotenv').config();
const express = require('express');
const routes = require('./routes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// ── Middleware ──────────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Routes ──────────────────────────────────────────────────────────────────
app.use(routes);

// ── Global error handler ────────────────────────────────────────────────────
app.use(errorHandler);

// ── Server ──────────────────────────────────────────────────────────────────
const HOST = process.env.HOST || 'localhost';
const PORT = parseInt(process.env.PORT) || 3000;

// FIX: app.listen(PORT, HOST, callback) — use both PORT and HOST
app.listen(PORT, HOST, () => {
  console.log(`Server running on http://${HOST}:${PORT}`);
});

module.exports = app;
