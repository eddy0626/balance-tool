import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import skillsRouter from './routes/skills';
import buildsRouter from './routes/builds';
import versionsRouter from './routes/versions';
import simulationsRouter from './routes/simulations';
import { AppError } from './utils/errors';

const app = express();

// Middleware
app.use(cors({
  origin: [
    'http://localhost:5180',
    'http://localhost:5181',
    'http://localhost:5182',
    'http://localhost:5183',
    'http://localhost:5173',
    'http://localhost:5174',
  ],
  credentials: true
}));

// Request size limit (prevent DoS)
app.use(express.json({ limit: '1mb' }));

// Request logging (simple)
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.path} ${res.statusCode} ${duration}ms`);
  });
  next();
});

// Routes
app.use('/api/skills', skillsRouter);
app.use('/api/builds', buildsRouter);
app.use('/api/versions', versionsRouter);
app.use('/api/simulations', simulationsRouter);

// Health check with details
app.get('/api/health', async (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: '2.0.0',
    endpoints: {
      skills: '/api/skills',
      builds: '/api/builds',
      versions: '/api/versions',
      simulations: '/api/simulations',
    },
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    code: 'NOT_FOUND',
    message: `Cannot ${req.method} ${req.path}`,
  });
});

// Error handler
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Error:', err.message);

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      code: err.code,
      message: err.message,
      details: err.details,
    });
  }

  // Prisma unique constraint error
  if (err.message.includes('Unique constraint')) {
    return res.status(409).json({
      code: 'CONFLICT',
      message: 'Resource already exists',
    });
  }

  res.status(500).json({
    code: 'INTERNAL_ERROR',
    message: process.env.NODE_ENV === 'development'
      ? err.message
      : 'Internal server error',
  });
});

export default app;
