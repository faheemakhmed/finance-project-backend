import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { config } from './config';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware';
import { userRoutes } from './modules/user';
import { recordRoutes } from './modules/record';
import { dashboardRoutes } from './modules/dashboard';
import { swaggerRoutes } from './docs/swagger';
import prisma from './config/database';

const app = express();

app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { success: false, message: 'Too many requests, please try again later' },
});
app.use('/api', limiter);

app.get('/health', async (_, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({
      success: true,
      message: 'Server is running',
      database: 'connected',
      timestamp: new Date().toISOString(),
    });
  } catch {
    res.json({
      success: true,
      message: 'Server is running',
      database: 'disconnected',
      timestamp: new Date().toISOString(),
    });
  }
});

app.use('/api-docs', ...swaggerRoutes);
app.use('/api/auth', userRoutes);
app.use('/api', recordRoutes);
app.use('/api', dashboardRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

const server = app.listen(config.server.port, () => {
  console.log(`Server running on port ${config.server.port}`);
});

process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully...');
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
});

export default app;
