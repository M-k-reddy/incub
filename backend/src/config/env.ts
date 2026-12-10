/** Reads required configuration once, failing fast when a secret is missing. */
function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable ${name}`);
  return value;
}

export const env = {
  get jwtSecret(): string {
    return required('JWT_SECRET');
  },
  get jwtExpiresIn(): string {
    return process.env.JWT_EXPIRES_IN ?? '1h';
  },
};
