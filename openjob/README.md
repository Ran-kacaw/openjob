# OpenJob RESTful API

Job portal REST API built with Node.js, Express, and PostgreSQL.

## Tech Stack
- Node.js + Express
- PostgreSQL + node-pg-migrate
- JWT (Access Token 3h + Refresh Token 7d)
- Joi validation
- bcryptjs

## Setup

1. Clone and install:
```bash
npm install
```

2. Copy `.env.example` to `.env` and fill in your values:
```bash
cp .env.example .env
```

3. Create PostgreSQL database:
```sql
CREATE DATABASE openjob;
```

4. Run migrations:
```bash
npm run migrate up
```

5. Start server:
```bash
npm start
```

## Environment Variables
```
DATABASE_URL=postgres://USER:PASSWORD@HOST:PORT/openjob
HOST=localhost
PORT=3000
ACCESS_TOKEN_SECRET=your_secret_here
REFRESH_TOKEN_SECRET=your_refresh_secret_here
```

## API Endpoints

### Public
- `POST /users` — Register
- `POST /authentications` — Login
- `PUT /authentications` — Refresh token
- `GET /companies` — List companies
- `GET /companies/:id` — Get company
- `GET /categories` — List categories
- `GET /categories/:id` — Get category
- `GET /jobs` — List jobs (query: `?title=&company-name=`)
- `GET /jobs/:id` — Get job
- `GET /jobs/company/:id` — Jobs by company
- `GET /jobs/category/:id` — Jobs by category

### Protected (Bearer Token required)
- `DELETE /authentications` — Logout
- `POST /companies` — Create company
- `PUT /companies/:id` — Update company
- `DELETE /companies/:id` — Delete company
- `POST /categories` — Create category
- `PUT /categories/:id` — Update category
- `DELETE /categories/:id` — Delete category
- `POST /jobs` — Create job
- `PUT /jobs/:id` — Update job
- `DELETE /jobs/:id` — Delete job
- `POST /applications` — Apply to job
- `GET /applications/user/:id` — Applications by user
- `GET /applications/job/:id` — Applications by job
- `PUT /applications/:id` — Update application status
- `DELETE /applications/:id` — Delete application
- `GET /bookmarks` — My bookmarks
- `POST /jobs/:jobId/bookmark` — Bookmark job
- `DELETE /jobs/:jobId/bookmark` — Remove bookmark
- `POST /documents` — Add document
- `DELETE /documents/:id` — Delete document
- `GET /profile` — My profile
- `GET /profile/applications` — My applications
- `GET /profile/bookmarks` — My bookmarks
