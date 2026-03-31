import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config.js';

import authRoutes from './routes/auth.js';
import studentsRoutes from './routes/students.js';
import assessmentsRoutes from './routes/assessments.js';
import analyticsRoutes from './routes/analytics.js';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: (origin, cb) => {
        // Allow same-origin / server-to-server requests (no Origin header)
        if (!origin) return cb(null, true);

        // In dev, Vite can bump ports (5173 -> 5174 etc.) if the default is taken.
        const allowedDev = new Set(['http://localhost:5173', 'http://localhost:5174']);
        if (env.NODE_ENV !== 'production' && allowedDev.has(origin)) {
          return cb(null, true);
        }

        // In prod (and as a default), keep it strict.
        return cb(null, origin === env.CORS_ORIGIN);
      },
      credentials: true,
    })
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(morgan('dev'));

  app.get('/api/health', (_req, res) => res.json({ ok: true }));

  app.use('/api/auth', authRoutes);
  app.use('/api/students', studentsRoutes);
  app.use('/api/assessments', assessmentsRoutes);
  app.use('/api/analytics', analyticsRoutes);

  app.use((req, res) => {
    res.status(404).json({ message: `Not found: ${req.method} ${req.path}` });
  });

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  });

  return app;
}
