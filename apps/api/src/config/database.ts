import mongoose from 'mongoose';
import { env } from '@lms/config';
import type { Logger } from '@lms/shared';

/**
 * Establishes the single Mongoose connection used by the whole process.
 * Connection options favor fast failure over silent hangs so deployment
 * issues surface immediately in logs/orchestrator health checks.
 */
export async function connectDatabase(logger: Logger): Promise<void> {
  mongoose.set('strictQuery', true);

  mongoose.connection.on('connected', () => logger.info('MongoDB connection established'));
  mongoose.connection.on('error', (err) => logger.error('MongoDB connection error', { err }));
  mongoose.connection.on('disconnected', () => logger.warn('MongoDB disconnected'));

  await mongoose.connect(env.MONGO_URI, {
    serverSelectionTimeoutMS: 8000,
  });
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
}
