# WorkSphere HR

**Smart HR. Better Workplaces.**

WorkSphere HR is a full-stack Employee Management System built for organizations of any size or
industry — IT companies, hospitals, schools, retail, manufacturing, or any small/medium business.
It covers employee records, attendance, leave management, announcements, notifications, and
reporting, with role-based access for Admin/HR, Managers, and Employees.

---

## Features

- **JWT authentication** with access/refresh tokens, protected routes, and role-based authorization
- **Three roles**: Admin/HR (full access), Manager (team-scoped access), Employee (self-service)
- **Employee management**: add/edit/deactivate, search, filter, sort, profile pages with photo upload
- **Configurable departments & designations** — not hard-coded to any one industry
- **Attendance**: employee check-in/check-out, automatic working-hours calculation, admin corrections
- **Leave management**: configurable leave types, balance tracking, apply/approve/reject/cancel,
  overlap and date-range validation
- **Announcements** with category & priority, visible to all roles
- **In-app notifications** (leave decisions, new announcements) with a navbar dropdown
- **Reports & analytics**: employee, attendance, and leave reports with charts
- **Responsive, modern SaaS-style UI** built with React + Bootstrap, with loading/empty states,
  toast notifications, and confirmation dialogs throughout

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React (Vite), React Router, Bootstrap 5, Bootstrap Icons, Axios, Chart.js |
| Backend | Python, Django, Django REST Framework |
| Database | MySQL |
| Auth | JWT via `djangorestframework-simplejwt` |

## Project Structure

```
WorkSphere-HR/
├── frontend/               React app (Vite)
│   └── src/
│       ├── components/     Reusable UI building blocks
│       ├── pages/          admin/, manager/, employee/, auth/
│       ├── services/       Axios API wrappers
│       ├── context/        AuthContext, ToastContext
│       ├── hooks/          useApiList, etc.
│       └── styles/         custom.css design system
│
├── backend/                 Django project
│   ├── config/               settings, urls, custom exception handler
│   ├── accounts/              custom User model, JWT auth, password reset
│   ├── employees/              Employee model/API + demo data seed command
│   ├── departments/            Department & Designation models/API
│   ├── attendance/             Attendance model/API, check-in/out
│   ├── leaves/                  LeaveType & LeaveRequest models/API
│   ├── announcements/          Announcement model/API
│   ├── notifications/          Notification model/API
│   ├── reports/                 Report endpoints
│   ├── dashboard/               Role-specific dashboard endpoints
│   └── requirements.txt
│
├── .gitignore
└── README.md
```

## Database Setup

The backend uses MySQL through `mysqlclient`. A dedicated database (`worksphere_hr`) is used
instead of reusing an existing `blog` database, so WorkSphere HR's schema never collides with
tables from unrelated projects. Create it in MySQL Workbench (or the MySQL CLI) with:

```sql
CREATE DATABASE IF NOT EXISTS worksphere_hr CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

If you'd rather point the app at your existing `blog` database, just change `DB_NAME` in
`backend/.env` — no code changes required.

## Environment Variables

Copy `backend/.env.example` to `backend/.env` and adjust as needed:

```
SECRET_KEY=change-this-to-a-long-random-string
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

DB_NAME=worksphere_hr
DB_USER=root
DB_PASSWORD=root
DB_HOST=localhost
DB_PORT=3306

CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

Copy `frontend/.env.example` to `frontend/.env`:

```
VITE_API_BASE_URL=http://localhost:8000/api
```

`backend/.env` and `frontend/.env` are git-ignored — never commit real secrets.

## Backend Setup

```bash
cd backend
python -m venv venv
```

Windows:
```bash
venv\Scripts\activate
```
macOS/Linux:
```bash
source venv/bin/activate
```

Install dependencies:
```bash
pip install -r requirements.txt
```

Run migrations:
```bash
python manage.py makemigrations
python manage.py migrate
```

Load demo data (departments, designations, leave types, admin/manager/employee accounts,
sample employees, attendance history, leave requests, and announcements):
```bash
python manage.py seed_demo_data
```

Run the backend:
```bash
python manage.py runserver
```

Run the automated test suite (46 tests covering auth, role-based access, attendance business
rules, leave approval workflow, department protections, announcements, notifications, and
dashboard/report permissions):
```bash
python manage.py test
```

The API is served at `http://localhost:8000/api/`, and the Django admin at `/admin/`.

## Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The app runs at `http://localhost:5173`.

Run the automated frontend test suite (42 tests covering auth context, protected-route
role guards, the login form, the reusable data table/pagination, and the API list hook):
```bash
npm test
```

## Demo Credentials

> Development/demo accounts only — do not use these in production.

| Role | Email | Password |
|---|---|---|
| Admin / HR | `admin@worksphere.com` | `Admin@123` |
| Manager | `manager@worksphere.com` | `Manager@123` |
| Employee | `employee@worksphere.com` | `Employee@123` |

## API Documentation (summary)

```
Auth
  POST   /api/auth/login/
  POST   /api/auth/refresh/
  POST   /api/auth/logout/
  GET    /api/auth/me/
  POST   /api/auth/change-password/
  POST   /api/auth/password-reset/
  POST   /api/auth/password-reset/confirm/

Employees
  GET/POST      /api/employees/
  GET/PUT/DELETE /api/employees/<id>/
  POST           /api/employees/<id>/activate/
  GET            /api/employees/me/

Departments / Designations
  GET/POST/PUT/DELETE /api/departments/
  GET/POST/PUT/DELETE /api/designations/

Attendance
  GET/POST/PUT   /api/attendance/
  GET            /api/attendance/my/
  POST           /api/attendance/check-in/
  POST           /api/attendance/check-out/

Leaves
  GET/POST/PUT   /api/leaves/
  POST           /api/leaves/<id>/approve/
  POST           /api/leaves/<id>/reject/
  POST           /api/leaves/<id>/cancel/
  GET            /api/leaves/balance/
  GET/POST/PUT/DELETE /api/leave-types/

Announcements
  GET/POST/PUT/DELETE /api/announcements/

Notifications
  GET   /api/notifications/
  GET   /api/notifications/unread_count/
  POST  /api/notifications/<id>/read/
  POST  /api/notifications/read-all/

Dashboard
  GET /api/dashboard/admin/
  GET /api/dashboard/manager/
  GET /api/dashboard/employee/

Reports
  GET /api/reports/employees/
  GET /api/reports/attendance/
  GET /api/reports/leaves/
```

All endpoints (except login/refresh/password-reset) require a `Bearer` access token and enforce
role-based permissions server-side — the frontend's role checks are a UX convenience, not the
security boundary.

## MySQL Workbench Verification

After running migrations, open MySQL Workbench and connect to `localhost:3306`. Under the
`worksphere_hr` schema you should see tables including `accounts_user`, `employees`,
`departments`, `designations`, `attendance`, `leave_types`, `leave_requests`, `announcements`,
and `notifications`.

## Testing Performed

The application was run end-to-end (not just compiled) before being marked complete:

- **49 automated Django tests** (`python manage.py test`) covering auth (login, inactive-user
  lockout, change password), role-based employee visibility and IDOR protection, attendance
  business rules (duplicate check-in, check-out-before-check-in, working-hours calculation),
  leave rules (date validation, overlap detection, manager-scoped approval), department
  protected-delete behavior, announcement notification fan-out and soft-delete, notification
  ownership, dashboard/report role gating, and profile-photo upload validation — all green
- **42 automated frontend tests** (`npm test`, Vitest + React Testing Library) covering the
  auth context (token persistence, session-expiry handling), `ProtectedRoute` role guards, the
  login form's validation and submit flow, the reusable `DataTable`/pagination component, the
  `useApiList` data-fetching hook, and token storage's remember-me behavior — all green
- Django `check`, `makemigrations`, and `migrate` run clean against MySQL
- Demo data seeded and verified via direct MySQL queries
- API smoke-tested with real HTTP requests against a running server: login for all 3 roles,
  dashboards, employee CRUD, leave apply/approve/reject, attendance check-in/out, role-based
  403s
- Frontend built with `vite build` (no errors, code-split into vendor/app chunks under the
  500KB warning threshold) and driven with a headless browser through the Admin, Manager, and
  Employee flows — login, dashboards, employee list/create/edit/view/deactivate/photo-upload,
  department & designation CRUD, attendance (check-in/out and admin corrections), leave
  requests (apply/approve/reject/cancel), reports, announcements (create/delete), notifications
  (mark read), settings, profile/change-password, manager team drill-down, and cross-role
  access guards — with zero console errors and zero failed HTTP responses across every run
- Real form submissions were verified end-to-end (UI → API → row confirmed in MySQL directly),
  including employee create/edit, a profile photo upload rendering back on the detail page, and
  the full forgot-password → email link → reset → login with new password loop
- Logout was verified to clear tokens and block access to protected routes; cross-role access
  (e.g. an Employee visiting an Admin-only URL) was verified to redirect to `/unauthorized`, and
  a manager acting on a leave request outside their team correctly gets 404 (not 403) - the same
  IDOR-safe pattern used for cross-employee record access, so no route ever leaks whether an
  out-of-scope record exists
- The Django admin panel (`/admin/`) was verified to accept the demo admin login
- Profile photo upload validation was found to be frontend-only and fixed: the backend now
  independently rejects oversized files (>3MB) and disallowed extensions via model validators,
  verified against the live running server with a real 4MB PNG (not just the test database)
- Mobile viewport (375px) checked for layout and confirmed free of horizontal overflow (a real
  bug was found here — a transformed off-canvas sidebar was widening the document's scrollable
  area — and fixed with `overflow-x: hidden` on `html, body`)

## Known Limitations

- Password-reset emails use Django's console email backend in development (the reset link is
  printed to the Django server console, not sent via real SMTP) — wire up a real email provider
  for production.
- Organization Settings (org name, default working hours, etc.) are stored per-browser in
  `localStorage` rather than a backend model, per the "keep Settings simple" guidance.
- Announcements and notifications lists show the first page of results; "load more" pagination
  was not added to those two views to keep scope focused.

## Deployment Notes

- Set `DEBUG=False`, a strong `SECRET_KEY`, and real `ALLOWED_HOSTS` / `CORS_ALLOWED_ORIGINS` in
  production `.env` files.
- Database credentials are entirely environment-driven (`DB_NAME`, `DB_USER`, `DB_PASSWORD`,
  `DB_HOST`, `DB_PORT`) — no source changes needed to point at a production MySQL instance.
- Serve Django static/media files via a proper web server or storage backend in production
  (`collectstatic` + your host's static file serving).
- Build the frontend with `npm run build` and serve the `frontend/dist/` output from any static
  host, pointing `VITE_API_BASE_URL` at your deployed API's URL.

---

© 2026 WorkSphere HR — Smart HR. Better Workplaces.
# WorkSphere-HR
