import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/AppError';

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof AppError) {
    const body: Record<string, unknown> = { message: err.message };
    if (err.errors && err.errors.length > 0) body.errors = err.errors;
    res.status(err.statusCode).json(body);
    return;
  }

  if ((err as { code?: string }).code === 'P2002') {
    res.status(409).json({ message: 'A record with this value already exists.' });
    return;
  }

  console.error('Unexpected error:', err);
  res.status(500).json({ message: 'Something went wrong on the server.' });
}

export function notFound(_req: Request, res: Response): void {
  res.status(404).json({ message: 'Route not found' });
}
