# SMS Charity App

React/Vite frontend and Node.js/Express backend with MongoDB-backed registration,
login, and email password reset.

## Documentation

See the **[Application specification](docs/APP_SPECIFICATION.md)** for scope,
roles, screens, workflows, business rules, and acceptance criteria.

Module specifications: [Members](docs/modules/MEMBERS.md),
[Donations](docs/modules/DONATIONS.md), [Programs](docs/modules/PROGRAMS.md),
and [Dashboard](docs/modules/DASHBOARD.md). Each defines required backend filters
and pagination. Read the [shared contract](docs/modules/COMMON.md) first.

See the **[Frontend API integration guide](docs/API.md)** for all implemented
endpoints, request/response examples, status codes, and setup.

## Local development

Install dependencies separately in `backend` and `frontend`:

```sh
cd backend
npm install
```

Copy `backend/.env.example` to `backend/.env` and fill in the values using the
[API guide](docs/API.md#backend-configuration), then run `npm run dev` from
`backend`. MongoDB connectivity is required for startup. The API defaults to
`http://localhost:5000`; health is at `/api/health`.

In another terminal:

```sh
cd frontend
npm install
npm run dev
```

Use the Vite URL printed in the terminal (normally `http://localhost:5173`).
Copy `frontend/.env.example` to `frontend/.env` to configure the API origin or
Cloudinary uploads. Set `FRONTEND_URL` in the backend environment to the browser's
origin if it differs from `http://localhost:5173`. On PowerShell, use `npm.cmd` if
execution policy blocks `npm.ps1`.

## Commands

| Directory | Command | Purpose |
| --- | --- | --- |
| `backend` | `npm run dev` | Start API with file watching |
| `backend` | `npm start` | Start API |
| `backend` | `npm test` | Run existing HTTP tests |
| `frontend` | `npm run dev` | Start Vite |
| `frontend` | `npm run build` | Build to `frontend/dist` |
| `frontend` | `npm run lint` | Run ESLint |

The existing campaign test is stale: `/api/campaigns` is not implemented and
returns 404. The backend API and frontend build are hosted separately. For a
hosted frontend, set `VITE_API_ORIGIN` to the backend service URL before building
and `FRONTEND_URL` to the frontend origin in the backend environment.

## Structure

```text
docs/API.md                         Frontend API integration guide
docs/APP_SPECIFICATION.md           Application behavior and implementation requirements
backend/src/app.js                  Express routes, JSON parsing, errors
backend/src/routes/authRoutes.js    Authentication route definitions
backend/src/controllers/authController.js
backend/src/models/User.js          MongoDB user schema
backend/src/config/                 Database and email configuration
backend/test/app.test.js            Existing HTTP tests
frontend/src/Pages/                 Login, signup, forgot password, dashboard
frontend/src/routes/index.jsx       Frontend routes and session flag checks
frontend/vite.config.js             Vite configuration
```

Keep secrets in the backend environment. Vite embeds `VITE_` variables in the
browser bundle. Commit only the `.env.example` templates.
