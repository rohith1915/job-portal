# JobPortal — Full Stack Application

A production-ready Job Portal built with **React + Node.js + Express + MongoDB**.

---

## Features

### Job Seeker
- Browse and search jobs (keyword, location, category, type, experience)
- Apply with cover letter
- Track application status with timeline (Applied → Reviewing → Shortlisted → Interview → Offered)
- Withdraw applications
- Profile management (skills, headline, bio, experience)
- Save jobs

### Employer
- Post, edit, and delete job listings
- Manage applicants per job posting
- Update applicant status (shortlist, reject, invite to interview, offer)
- Dashboard with stats (views, applicants, active jobs)
- Pause/activate job listings

### General
- JWT authentication with role-based access (seeker / employer / admin)
- Full-text job search (MongoDB text index)
- Pagination + multi-field filtering
- Responsive mobile-first UI (Tailwind CSS)

---

## Tech Stack

| Layer     | Technology                          |
|-----------|-------------------------------------|
| Frontend  | React 18, React Router v6, Tailwind CSS, Axios |
| Backend   | Node.js, Express 4, Mongoose ODM    |
| Database  | MongoDB Atlas                       |
| Auth      | JWT + bcryptjs                      |
| Uploads   | Cloudinary (resume / logo)          |
| Email     | Nodemailer (application alerts)     |

---

## Project Structure

```
job-portal/
├── backend/
│   ├── server.js                  # Express entry point
│   ├── config/
│   │   ├── db.js                  # MongoDB connection
│   │   └── seed.js                # Test data seeder
│   ├── models/
│   │   ├── User.js                # JWT, bcrypt, seeker/employer schema
│   │   ├── Job.js                 # Full-text indexed job schema
│   │   └── Company.js             # Company + Application schemas
│   ├── controllers/
│   │   ├── authController.js      # register, login, getMe, updatePassword
│   │   ├── jobController.js       # CRUD + search + filter + pagination
│   │   └── applicationController.js # apply, track, update status, withdraw
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── jobRoutes.js
│   │   ├── applicationRoutes.js
│   │   ├── companyRoutes.js
│   │   └── userRoutes.js
│   └── middleware/
│       └── auth.js                # protect + authorize(roles)
│
└── frontend/
    └── src/
        ├── App.jsx                # Router + protected routes
        ├── context/
        │   └── AuthContext.jsx    # Global auth state
        ├── hooks/
        │   └── useJobs.js         # useJobs, useJob, useMyApplications, etc.
        ├── utils/
        │   └── api.js             # Axios instance + interceptors
        ├── components/
        │   └── common/
        │       ├── Navbar.jsx
        │       └── index.jsx      # JobCard, StatusBadge, Spinner, EmptyState
        └── pages/
            ├── Home.jsx           # Landing page + job search
            ├── Jobs.jsx           # Job listings + filters
            ├── JobDetail.jsx      # Job detail + apply modal
            ├── SeekerDashboard.jsx # Application tracker
            ├── EmployerDashboard.jsx # Job management + applicants
            ├── PostJob.jsx        # Create/edit job form
            ├── Login.jsx
            ├── Register.jsx
            ├── Profile.jsx
            └── NotFound.jsx
```

---

## Quick Start

### 1. Clone and install

```bash
git clone <your-repo-url>
cd job-portal
```

### 2. Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env` and fill in:
- `MONGO_URI` — your MongoDB Atlas connection string
- `JWT_SECRET` — any long random string (e.g. `openssl rand -hex 32`)
- `CLOUDINARY_*` — from your Cloudinary dashboard (optional)
- `EMAIL_*` — Gmail SMTP credentials (optional)

```bash
# Seed test data
npm run seed

# Start dev server
npm run dev
```

Backend runs on **http://localhost:5000**

### 3. Frontend setup

```bash
cd ../frontend
npm install
npm start
```

Frontend runs on **http://localhost:3000** (proxies API calls to :5000)

---

## Test Accounts (after seeding)

| Role     | Email                  | Password     |
|----------|------------------------|--------------|
| Employer | employer@test.com      | password123  |
| Seeker   | seeker@test.com        | password123  |

---

## API Reference

### Auth
| Method | Endpoint             | Description           | Auth |
|--------|----------------------|-----------------------|------|
| POST   | /api/auth/register   | Register user         | —    |
| POST   | /api/auth/login      | Login, returns JWT    | —    |
| GET    | /api/auth/me         | Get current user      | ✓    |
| PUT    | /api/auth/password   | Update password       | ✓    |

### Jobs
| Method | Endpoint             | Description                  | Auth            |
|--------|----------------------|------------------------------|-----------------|
| GET    | /api/jobs            | List/search jobs (paginated) | —               |
| GET    | /api/jobs/:id        | Get single job               | —               |
| GET    | /api/jobs/my         | Employer's own jobs          | employer        |
| POST   | /api/jobs            | Create job                   | employer        |
| PUT    | /api/jobs/:id        | Update job                   | employer/admin  |
| DELETE | /api/jobs/:id        | Delete job                   | employer/admin  |

#### Job search query params
```
GET /api/jobs?keyword=react&location=bangalore&jobType=full-time
              &experience=mid&category=Technology&remote=true
              &salaryMin=600000&salaryMax=1500000&page=1&limit=12
```

### Applications
| Method | Endpoint                         | Description              | Auth     |
|--------|----------------------------------|--------------------------|----------|
| POST   | /api/applications/:jobId         | Apply for a job          | seeker   |
| GET    | /api/applications/my             | My applications          | seeker   |
| GET    | /api/applications/job/:jobId     | Job's applicants         | employer |
| PUT    | /api/applications/:id/status     | Update status            | employer |
| PUT    | /api/applications/:id/withdraw   | Withdraw application     | seeker   |

### Companies
| Method | Endpoint             | Description         | Auth     |
|--------|----------------------|---------------------|----------|
| POST   | /api/companies       | Create company      | employer |
| GET    | /api/companies       | List all companies  | —        |
| GET    | /api/companies/:id   | Get company         | —        |
| PUT    | /api/companies/:id   | Update company      | employer |

---

## Environment Variables

```env
# Server
PORT=5000
NODE_ENV=development

# MongoDB Atlas
MONGO_URI=mongodb+srv://...

# JWT
JWT_SECRET=your_long_random_secret
JWT_EXPIRE=30d

# Cloudinary (resume/logo uploads)
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...

# Email notifications (Nodemailer)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=you@gmail.com
EMAIL_PASS=your_app_password

# CORS
CLIENT_URL=http://localhost:3000
```

---

## Deployment

### Backend → Railway / Render / Fly.io
1. Push backend folder to GitHub
2. Connect to Railway/Render
3. Set all environment variables
4. Deploy — auto-detects `npm start`

### Frontend → Vercel / Netlify
1. Push frontend folder to GitHub
2. Connect to Vercel
3. Set `REACT_APP_API_URL=https://your-backend-url.com/api`
4. Deploy

### MongoDB → MongoDB Atlas
1. Create free cluster at mongodb.com/atlas
2. Whitelist `0.0.0.0/0` in Network Access
3. Copy connection string to `MONGO_URI`

---

## Next Steps / Extensions

- [ ] Email notifications on application status change
- [ ] Resume upload via Cloudinary
- [ ] Company logo upload
- [ ] Admin dashboard (user management, job moderation)
- [ ] Saved jobs / bookmarks
- [ ] Job alerts (email digest)
- [ ] OAuth login (Google)
- [ ] Interview scheduling with calendar integration
- [ ] Chat between employer and applicant
