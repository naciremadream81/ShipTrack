export interface AppError {
  message: string;
  code?: string;
  status?: number;
  timestamp: Date;
  stack?: string;
}

export class AppError extends Error {
  public code?: string;
  public status?: number;
  public timestamp: Date;

  constructor(message: string, code?: string, status?: number) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.status = status;
    this.timestamp = new Date();
  }
}

export function handleError(error: unknown): AppError {
  if (error instanceof AppError) {
    return error;
  }

  if (error instanceof Error) {
    return new AppError(error.message, 'UNKNOWN_ERROR');
  }

  if (typeof error === 'string') {
    return new AppError(error, 'STRING_ERROR');
  }

  return new AppError('An unexpected error occurred', 'UNKNOWN_ERROR');
}

export function logError(error: AppError, context?: string) {
  const errorLog = {
    ...error,
    context,
    userAgent: navigator.userAgent,
    url: window.location.href,
  };

  console.error('Application Error:', errorLog);

  // In production, send to error reporting service
  if (process.env.NODE_ENV === 'production') {
    // Example: sendToErrorService(errorLog);
  }
}

export function isNetworkError(error: unknown): boolean {
  if (error instanceof AppError) {
    return error.code === 'NETWORK_ERROR' || error.status === 0;
  }
  
  if (error instanceof Error) {
    return error.message.includes('fetch') || error.message.includes('network');
  }
  
  return false;
}
