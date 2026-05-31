const express = require('express');
const router = express.Router();

const authenticate = require('../middleware/authenticate');
const validate = require('../middleware/validate');

const {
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
} = require('../validators/schemas');

const authHandlers = require('../handlers/authentications');
const categoriesHandlers = require('../handlers/categories');
const companiesHandlers = require('../handlers/companies');
const jobsHandlers = require('../handlers/jobs');
const applicationsHandlers = require('../handlers/applications');
const bookmarksHandlers = require('../handlers/bookmarks');
const documentsHandlers = require('../handlers/documents');
const profileHandlers = require('../handlers/profile');
const usersHandlers = require('../handlers/users');

// ── USERS ──────────────────────────────────────────────────────────────────
router.post('/users', validate(userSchema), usersHandlers.addUser);
router.get('/users/:id', usersHandlers.getUserById);

// ── AUTHENTICATIONS ────────────────────────────────────────────────────────
router.post('/authentications', validate(loginSchema), authHandlers.login);
router.put('/authentications', validate(refreshTokenSchema), authHandlers.refreshToken);
// FIX: logout MUST be protected by authenticate middleware
router.delete('/authentications', authenticate, validate(refreshTokenSchema), authHandlers.logout);

// ── CATEGORIES ─────────────────────────────────────────────────────────────
router.get('/categories', categoriesHandlers.getAll);
router.get('/categories/:id', categoriesHandlers.getById);
router.post('/categories', authenticate, validate(categorySchema), categoriesHandlers.create);
router.put('/categories/:id', authenticate, validate(categoryUpdateSchema), categoriesHandlers.update);
router.delete('/categories/:id', authenticate, categoriesHandlers.delete);

// ── COMPANIES ──────────────────────────────────────────────────────────────
router.get('/companies', companiesHandlers.getAll);
router.get('/companies/:id', companiesHandlers.getById);
// FIX: validate uses companySchema (location & description required)
router.post('/companies', authenticate, validate(companySchema), companiesHandlers.create);
// FIX: update uses companyUpdateSchema (all fields optional)
router.put('/companies/:id', authenticate, validate(companyUpdateSchema), companiesHandlers.update);
router.delete('/companies/:id', authenticate, companiesHandlers.delete);

// ── JOBS ───────────────────────────────────────────────────────────────────
// NOTE: specific routes BEFORE parameterized routes to avoid conflicts
router.get('/jobs/company/:id', jobsHandlers.getByCompany);
router.get('/jobs/category/:id', jobsHandlers.getByCategory);
router.get('/jobs', jobsHandlers.getAll);
router.get('/jobs/:id', jobsHandlers.getById);
router.post('/jobs', authenticate, validate(jobSchema), jobsHandlers.create);
// FIX: PUT /jobs/:id uses jobUpdateSchema (all fields optional)
router.put('/jobs/:id', authenticate, validate(jobUpdateSchema), jobsHandlers.update);
router.delete('/jobs/:id', authenticate, jobsHandlers.delete);

// ── APPLICATIONS ───────────────────────────────────────────────────────────
router.post('/applications', authenticate, validate(applicationSchema), applicationsHandlers.create);
// NOTE: specific routes before parameterized
router.get('/applications/user/:id', authenticate, applicationsHandlers.getByUser);
router.get('/applications/job/:id', authenticate, applicationsHandlers.getByJob);
router.put('/applications/:id', authenticate, validate(applicationUpdateSchema), applicationsHandlers.update);
router.delete('/applications/:id', authenticate, applicationsHandlers.delete);

// ── BOOKMARKS ──────────────────────────────────────────────────────────────
router.get('/bookmarks', authenticate, bookmarksHandlers.getAll);
router.post('/jobs/:jobId/bookmark', authenticate, bookmarksHandlers.create);
router.delete('/jobs/:jobId/bookmark', authenticate, bookmarksHandlers.delete);

// ── DOCUMENTS ──────────────────────────────────────────────────────────────
router.post('/documents', authenticate, validate(documentSchema), documentsHandlers.create);
router.delete('/documents/:id', authenticate, documentsHandlers.delete);

// ── PROFILE ────────────────────────────────────────────────────────────────
router.get('/profile', authenticate, profileHandlers.getProfile);
router.get('/profile/applications', authenticate, profileHandlers.getApplications);
router.get('/profile/bookmarks', authenticate, profileHandlers.getBookmarks);

module.exports = router;
