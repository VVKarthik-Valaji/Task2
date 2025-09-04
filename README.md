# Employee Admin App

Secure admin panel to manage employee records with authentication, validation, and SQLite database.

## Features
- Admin login with JWT (2h expiry)
- CRUD for employees (first name, last name, email, phone, position, salary)
- Input validation with meaningful error responses
- SQLite via better-sqlite3 (WAL mode)
- Security headers (helmet), CORS, CSP for UI
- Minimal web UI served from `/public`

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Run in development (auto-reload):
```bash
npm run dev
```

3. Open the app:
- Visit `http://localhost:3000`
- Default admin credentials:
  - Email: `admin@example.com`
  - Password: `Admin@12345`

4. Production build/run:
```bash
npm start
```

## Configuration
Create a `.env` file to override defaults:
```
PORT=3000
JWT_SECRET=your_long_random_secret
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=StrongPassword123!
DATABASE_FILE=data.sqlite
```

## API
- `POST /api/auth/login` → `{ token }`
- `GET /api/employees` (auth)
- `GET /api/employees/:id` (auth)
- `POST /api/employees` (auth)
- `PUT /api/employees/:id` (auth)
- `DELETE /api/employees/:id` (auth)

Send `Authorization: Bearer <token>` for all employee routes.

## Notes
- Change `JWT_SECRET` in production and set strong admin credentials.
- Back up `data.sqlite` if you want to preserve data.

