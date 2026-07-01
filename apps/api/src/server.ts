import { env } from '@lms/config';
import { createLogger } from '@lms/shared';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { buildContainer } from './container/index.js';
import { createApp } from './app.js';

const logger = createLogger(env.LOG_LEVEL, env.NODE_ENV);

async function bootstrap(): Promise<void> {
  await connectDatabase(logger);

  const container = buildContainer(logger);
  const app = createApp(container, logger);

  const server = app.listen(env.PORT, () => {
    logger.info(`API listening on port ${env.PORT} [${env.NODE_ENV}]`);
    logger.info(`Swagger docs available at http://localhost:${env.PORT}/api-docs`);
  });

  const shutdown = async (signal: string): Promise<void> => {
    logger.info(`Received ${signal}, shutting down gracefully...`);
    server.close(async () => {
      await disconnectDatabase();
      logger.info('Shutdown complete');
      process.exit(0);
    });
    setTimeout(() => {
      logger.error('Forced shutdown after timeout');
      process.exit(1);
    }, 10_000).unref();
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
  process.on('unhandledRejection', (reason) => {
    logger.error('Unhandled promise rejection', { reason });
  });
}

bootstrap().catch((err) => {
  // eslint-disable-next-line no-console
  console.error('Fatal error during bootstrap:', err);
  process.exit(1);
});
