# SMS Charity App

React (JavaScript) frontend and Node.js/Express backend in an npm workspace.
The starter displays sample charity campaigns fetched from the API. Campaigns
are static demo data; there is no database, authentication, SMS integration,
or payment processing yet.

## Requirements

- Node.js 22.12 or newer
- npm (included with Node.js)

## Local development

Run from the repository root:

```sh
npm install
npm run dev
```

- Frontend: http://localhost:5173
- Backend health: http://localhost:5000/api/health
- Campaign API: http://localhost:5000/api/campaigns

On Windows PowerShell, use `npm.cmd` instead of `npm` if script execution
policy blocks `npm.ps1`. Stop both development servers with Ctrl+C.

The frontend proxies `/api` requests to the backend, so no CORS setup is needed.
The backend defaults to port 5000. To override it, copy `backend/.env.example`
to `backend/.env` and change `PORT`; also update the API proxy targets in
`frontend/vite.config.js` to match. No environment file is required by default.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Run both apps with automatic reload |
| `npm run dev:frontend` | Run only Vite |
| `npm run dev:backend` | Run only the API |
| `npm test` | Run API integration tests |
| `npm run build` | Build React into `frontend/dist` |
| `npm start` | Start Node.js, serving the API and built frontend |

## Production build

```sh
npm ci
npm test
npm run build
npm start
```

Open http://localhost:5000. Build before starting the server to serve the UI.
The build requires development dependencies. Set `PORT` using your hosting
environment when deploying. Serve the UI and API from the same origin.

## Structure

```text
frontend/
  src/App.jsx            Campaign UI with loading, empty, and error states
  src/styles.css         Responsive styles
  vite.config.js         React tooling and local API proxy
backend/
  src/app.js             Express app, routes, error handling, static serving
  src/server.js          Server startup and shutdown
  src/data/campaigns.js  Sample campaigns (INR)
  test/app.test.js       HTTP integration tests
```

Dependencies are installed once at the root. Commit `package-lock.json` so
`npm ci` can reproduce the installation. Keep secrets in ignored `.env` files.
