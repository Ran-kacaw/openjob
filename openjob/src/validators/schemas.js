const Joi = require('joi');

// ── USERS ──────────────────────────────────────────────────────────────────
const userSchema = Joi.object({
  name: Joi.string().min(1).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  role: Joi.string().valid('user', 'admin').default('user'),
});

// ── AUTHENTICATIONS ────────────────────────────────────────────────────────
const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string().required(),
});

// ── CATEGORIES ─────────────────────────────────────────────────────────────
const categorySchema = Joi.object({
  name: Joi.string().min(1).required(),
});

const categoryUpdateSchema = Joi.object({
  name: Joi.string().min(1).optional(),
});

// ── COMPANIES ──────────────────────────────────────────────────────────────
// FIX: location & description are required for create
const companySchema = Joi.object({
  name: Joi.string().min(1).required(),
  location: Joi.string().min(1).required(),
  description: Joi.string().min(1).required(),
});

// FIX: separate schema for update — all fields optional
const companyUpdateSchema = Joi.object({
  name: Joi.string().min(1).optional(),
  location: Joi.string().min(1).optional(),
  description: Joi.string().min(1).optional(),
});

// ── JOBS ───────────────────────────────────────────────────────────────────
const jobSchema = Joi.object({
  title: Joi.string().min(1).required(),
  description: Joi.string().min(1).required(),
  location: Joi.string().min(1).required(),
  salary: Joi.number().integer().min(0).required(),
  company_id: Joi.string().required(),
  category_id: Joi.string().required(),
});

// FIX: all fields optional for update
const jobUpdateSchema = Joi.object({
  title: Joi.string().min(1).optional(),
  description: Joi.string().min(1).optional(),
  location: Joi.string().min(1).optional(),
  salary: Joi.number().integer().min(0).optional(),
  company_id: Joi.string().optional(),
  category_id: Joi.string().optional(),
});

// ── APPLICATIONS ───────────────────────────────────────────────────────────
const applicationSchema = Joi.object({
  job_id: Joi.string().required(),
});

const applicationUpdateSchema = Joi.object({
  status: Joi.string().valid('pending', 'accepted', 'rejected').required(),
});

// ── DOCUMENTS ──────────────────────────────────────────────────────────────
const documentSchema = Joi.object({
  title: Joi.string().min(1).required(),
  url: Joi.string().uri().required(),
});

module.exports = {
  userSchema,
  loginSchema,
  refreshTokenSchema,
  categorySchema,
  categoryUpdateSchema,
  companySchema,
  companyUpdateSchema,
  jobSchema,
  jobUpdateSchema,
  applicationSchema,
  applicationUpdateSchema,
  documentSchema,
};
