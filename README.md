# Multi-Tenant Feature Flag Management System (SaaS)

A SaaS-style Multi-Tenant Feature Flag Management System built using **Node.js + Express**, **Prisma ORM with SQLite**, and a built **ReactJS** Single Page Application using **Vite**. The system allows organizations (tenants) to toggle features dynamically, featuring database-level soft deletes and role-based access control.

---

## Key Features

1. **Light / Dark Theme Switching**: All portals feature an elegant theme switcher (☀️/🌙) that adapts to light/dark themes in real-time, utilizing HSL-harmonized variables and persisting selection in `localStorage`.
2. **Database Soft Deletes**: When a flag is deleted in the admin interface, the record is **not deleted** from the SQLite database. Instead, it is soft-deleted by setting `isDeleted = true`. If an admin recreates the flag later, it is automatically restored (`isDeleted = false`), preventing SQLite unique index conflicts.
3. **404 Handling for Missing Flags**: Querying non-existent or soft-deleted flags via the End User lookup endpoint returns a **`404 Not Found`** code. The checker UI displays a red `404 - NOT FOUND` alert instead of a fallback disabled state.

---

## Project Structure

```
Byepo project/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma        # Prisma Database Schema (SQLite + Soft Delete)
│   │   └── dev.db               # SQLite database file
│   ├── src/
│   │   ├── index.js             # Server startup, static build serving, CORS
│   │   ├── db.js                # Prisma Client instance
│   │   ├── auth.js              # Org Admin Login/Signup handlers
│   │   ├── middleware.js        # Authentication & Role checking middlewares
│   │   └── routes/
│   │       ├── superadmin.js    # Super Admin API
│   │       ├── flags.js         # Org Admin feature flags CRUD API (Soft Delete)
│   │       └── check.js         # Public feature checking API (404 on missing)
│   ├── seed.js                  # Pre-seeds sample data
│   └── package.json             # Backend dependencies
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── ThemeToggle.jsx  # Reusable theme switch component
│   │   ├── pages/
│   │   │   ├── Gateway.jsx      # Portal Hub Landing
│   │   │   ├── SuperAdmin.jsx   # Super Admin dashboard
│   │   │   ├── OrgAdmin.jsx     # Org Admin dashboard
│   │   │   └── UserChecker.jsx  # End User check page
│   │   ├── App.jsx              # React Router setup
│   │   ├── index.css            # Stylesheet (dark/light themes)
│   │   └── main.jsx             # React mounting entrypoint
│   ├── dist/                    # Compiled React app directory
│   ├── vite.config.js           # Vite development server proxy
│   └── package.json             # Frontend React dependencies
├── tests/
│   └── api.test.js              # Integration test script (asserts soft-deletes)
└── README.md                    # Project guidance
```

---

## Setup & Running Locally

### 1. Backend Setup & Database Seeding
Navigate to the `backend/` folder, install dependencies, sync the SQLite schema, and run the database seeder:
```bash
cd backend
npm install
npm run prisma:migrate
npm run seed
```
*Seeded configurations:*
- **Tenants**: Acme Corp (`acme-corp`), Globex Corporation (`globex`)
- **Admins**: `admin@acme.com` (password: `acmeadmin123`), `admin@globex.com` (password: `globexadmin123`)
- **Flags**: Sample flags like `new_checkout` and `premium_branding`.

### 2. Frontend Setup & Build
Navigate to the `frontend/` folder, install dependencies, and build the ReactJS application:
```bash
cd ../frontend
npm install
npm run build
```
This builds the React project into `frontend/dist/`.

### 3. Launching the App
Go back to the `backend/` folder and start the server:
```bash
cd ../backend
npm start
```
The server will boot on [http://localhost:3000](http://localhost:3000) and statically host the compiled ReactJS app.

---

## Verification & Testing

### Running Integration Tests
To execute the automated end-to-end integration tests (asserting JWT auth, tenant isolation, soft-deletes, restorations, and 404 behavior), open a new terminal and run:
```bash
node tests/api.test.js
```
All tests should pass successfully.

### Developing Frontend with Hot Reloading
If you are developing the React UI and want instantaneous hot-reloading:
1. Ensure the backend is running (`npm start` on port 3000).
2. Open a separate terminal, navigate to `frontend/` and start Vite:
   ```bash
   cd frontend
   npm run dev
   ```
3. Open [http://localhost:5173/](http://localhost:5173/) in your browser. All API requests will be proxied to the backend automatically.
