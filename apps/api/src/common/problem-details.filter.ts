import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ZodError } from 'zod';

/**
 * Normalizes HTTP, Zod validation, and unexpected errors into RFC 7807 Problem Details.
 */
@Catch()
export class ProblemDetailsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let title = 'Internal Server Error';
    let detail = 'An unexpected error occurred. Please try again.';
    let errors: Record<string, string[]> | undefined;

    if (exception instanceof ZodError) {
      status = HttpStatus.BAD_REQUEST;
      title = 'Validation Error';
      detail = exception.errors[0]?.message ?? 'Request validation failed';
      errors = {};
      for (const issue of exception.errors) {
        const key = issue.path.join('.') || 'root';
        errors[key] = errors[key] ?? [];
        errors[key].push(issue.message);
      }
    } else if (exception instanceof HttpException) {
      status = exception.getStatus();
      const body = exception.getResponse();
      title = exception.name.replace(/Exception$/, '');
      if (typeof body === 'string') {
        detail = body;
      } else if (typeof body === 'object' && body !== null) {
        const record = body as Record<string, unknown>;
        if (Array.isArray(record.message)) {
          detail = String(record.message[0] ?? detail);
        } else if (typeof record.message === 'string') {
          detail = record.message;
        }
      }
    } else if (exception instanceof Error) {
      detail = process.env.NODE_ENV === 'production' ? detail : exception.message;
    }

    response.status(status).json({
      type: `https://traderking.ai/errors/${status}`,
      title,
      status,
      detail,
      instance: request.url,
      timestamp: new Date().toISOString(),
      ...(errors ? { errors } : {}),
    });
  }
}
