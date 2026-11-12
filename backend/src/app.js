import express from 'express';
import cors from "cors";
// import { existsSync } from 'node:fs';
// import { fileURLToPath } from 'node:url';
import authRoutes from './routes/authRoutes.js';

export const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '100kb' }));

// CORS configuration
app.use(
  cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'sms-charity-api' });
});
app.use('/api/auth', authRoutes);
app.use('/api', (_req, res) => res.status(404).json({ error: 'API endpoint not found' }));

// const frontendDist = fileURLToPath(new URL('../../frontend/dist/', import.meta.url));
// if (existsSync(frontendDist)) {
//   app.use(express.static(frontendDist));
//   app.get('/{*path}', (_req, res) => res.sendFile(`${frontendDist}/index.html`));
// }

app.use((_req, res) => res.status(404).json({ error: 'Not found' }));
app.use((error, _req, res, _next) => {
  const status = error.status >= 400 && error.status < 500 ? error.status : 500;
  if (status === 500) console.error(error);
  res.status(status).json({ error: status === 500 ? 'Internal server error' : 'Invalid request' });
});
