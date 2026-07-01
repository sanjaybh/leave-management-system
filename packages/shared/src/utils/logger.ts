import winston from 'winston';

/**
 * Centralized Winston logger. Every module imports this instead of
 * instantiating its own transport configuration, so log format and
 * destinations stay consistent app-wide.
 */
const { combine, timestamp, printf, colorize, json } = winston.format;

const devFormat = combine(
  colorize(),
  timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  printf(({ level, message, timestamp: ts, ...meta }) => {
    const metaStr = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
    return `${ts} [${level}] ${message}${metaStr}`;
  }),
);

const prodFormat = combine(timestamp(), json());

export function createLogger(level: string, env: string): winston.Logger {
  return winston.createLogger({
    level,
    format: env === 'production' ? prodFormat : devFormat,
    transports: [new winston.transports.Console()],
    silent: env === 'test',
  });
}

export type Logger = winston.Logger;
