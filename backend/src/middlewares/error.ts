/**
 * API Error
 * ----------
 * A custom error class that extends the native JavaScript `Error` object.
 * Used to handle HTTP-related errors in a consistent way across the application.
 */
class ApiError extends Error {
  public statusCode: number;
  public code?: string;
  public details?: Record<string, unknown>;

  constructor(
    statusCode: number,
    message: string | undefined,
    stack = "",
    code?: string,
    details?: Record<string, unknown>
  ) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;

    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

export default ApiError;
