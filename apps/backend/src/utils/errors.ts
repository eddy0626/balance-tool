export class AppError extends Error {
  constructor(
    public code: string,
    public message: string,
    public statusCode: number = 400,
    public details?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export const ErrorCodes = {
  BAD_REQUEST: 'BAD_REQUEST',
  NOT_FOUND: 'NOT_FOUND',
  CONFLICT: 'CONFLICT',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
} as const;

export function notFound(resource: string): AppError {
  return new AppError(
    ErrorCodes.NOT_FOUND,
    `${resource} not found`,
    404
  );
}

export function badRequest(message: string): AppError {
  return new AppError(
    ErrorCodes.BAD_REQUEST,
    message,
    400
  );
}

export function conflict(message: string): AppError {
  return new AppError(
    ErrorCodes.CONFLICT,
    message,
    409
  );
}
