import { ApiError } from '../api/client';

/** The message to show a person for any thrown value. */
export const messageFor = (error: unknown): string =>
  error instanceof ApiError ? error.message : 'Something went wrong. Please try again.';
