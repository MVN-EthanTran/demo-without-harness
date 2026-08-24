/**
 * JWT signing configuration.
 *
 * The secret falls back to a hardcoded value for local demo use only.
 * In any real deployment set JWT_SECRET (and never commit the real one).
 */
export const jwtConstants = {
  secret: process.env.JWT_SECRET ?? 'dev-only-insecure-secret-change-me',
  /** Token lifetime in seconds (default 1 hour). */
  expiresIn: Number(process.env.JWT_EXPIRES_IN ?? 3600),
};
