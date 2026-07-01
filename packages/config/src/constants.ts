/**
 * Centralized, framework-agnostic constants. Nothing in the application
 * layer should hardcode any of these values directly.
 */
export const TOKEN_CONSTANTS = {
  EMAIL_VERIFICATION_TOKEN_BYTES: 32,
  PASSWORD_RESET_TOKEN_BYTES: 32,
  PASSWORD_RESET_TOKEN_TTL_MINUTES: 30,
  EMAIL_VERIFICATION_TOKEN_TTL_HOURS: 24,
} as const;

export const PAGINATION_DEFAULTS = {
  PAGE: 1,
  LIMIT: 20,
  MAX_LIMIT: 100,
} as const;

export const LEAVE_RULES = {
  MIN_NOTICE_PERIOD_DAYS_DEFAULT: 2,
  MAX_BACKDATED_DAYS: 3,
} as const;

export const PASSWORD_POLICY = {
  MIN_LENGTH: 8,
  REGEX: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/,
  MESSAGE:
    'Password must be at least 8 characters and include uppercase, lowercase, a number, and a symbol.',
} as const;

export const COOKIE_NAMES = {
  REFRESH_TOKEN: 'lms_refresh_token',
} as const;
