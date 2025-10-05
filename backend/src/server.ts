import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import routes from "./routes";
import { appConfig } from "./config/env";
import { errorHandler } from "./middlewares/errorHandler";
import { dbPool } from "./db/pool";
import authRoutes from "./routes/authRoutes";
import { authMiddleware } from "./middlewares/authMiddleware";

const app = express();

app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan(appConfig.env === 'production' ? 'combined' : 'dev'));

app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

app.use('/api/auth', authRoutes);
app.use('/api', authMiddleware, routes);

app.use(errorHandler);

export function startServer() {
  return app.listen(appConfig.port, appConfig.host, () => {
    console.log(`API server listening on http://${appConfig.host}:${appConfig.port}`);
  });
}

if (require.main === module) {
  startServer();

  const gracefulShutdown = async () => {
    console.log('Shutting down gracefully...');
    await dbPool.end();
    process.exit(0);
  };

  process.on('SIGINT', gracefulShutdown);
  process.on('SIGTERM', gracefulShutdown);
}

export default app;
