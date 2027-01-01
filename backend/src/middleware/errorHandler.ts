import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import mongoose from 'mongoose';
import multer from 'multer';

export class AppError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
  }
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  if (err instanceof ZodError) {
    const details = err.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
    const first = details[0];
    const message = first
      ? first.field && (first.message === 'Required' || first.message.startsWith('Expected '))
        ? `${first.field}: ${first.message}`
        : first.message
      : 'Validation failed.';
    res.status(400).json({
      error: message,
      details,
    });
    return;
  }

  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      res.status(400).json({ error: 'Image must be 5 MB or smaller.' });
      return;
    }
    res.status(400).json({ error: err.message });
    return;
  }

  if (err instanceof mongoose.Error.CastError) {
    res.status(400).json({ error: 'Invalid identifier provided.' });
    return;
  }

  if (typeof err === 'object' && err !== null && 'code' in err && (err as { code?: number }).code === 11000) {
    const keyValue = (err as { keyValue?: Record<string, unknown> }).keyValue || {};
    const field = Object.keys(keyValue)[0];
    const message = field === 'email'
      ? 'An account with this email already exists.'
      : field
      ? `A record with this ${field} already exists.`
      : 'A record with this value already exists.';
    res.status(409).json({ error: message });
    return;
  }

  if (err instanceof Error) {
    console.error('Unhandled server error:', err.message);
    res.status(500).json({ error: err.message || 'An unexpected server error occurred.' });
    return;
  }

  res.status(500).json({ error: 'An unexpected server error occurred.' });
}
