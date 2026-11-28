import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import * as crypto from 'crypto';
import { NextFunction, Request, Response } from 'express';

export interface LatencySnapshot {
  totalRequests: number;
  errorCount: number;
  p50Ms: number;
  p95Ms: number;
  p99Ms: number;
  recentSampleCount: number;
}

@Injectable()
export class SystemMetricsService {
  private readonly latenciesMs: number[] = [];
  private totalRequests = 0;
  private errorCount = 0;

  recordRequest(durationMs: number, statusCode: number): void {
    this.totalRequests += 1;
    if (statusCode >= 500) {
      this.errorCount += 1;
    }
    this.latenciesMs.push(durationMs);
    if (this.latenciesMs.length > 500) {
      this.latenciesMs.shift();
    }
  }

  getSnapshot(): LatencySnapshot {
    if (this.latenciesMs.length === 0) {
      return {
        totalRequests: this.totalRequests,
        errorCount: this.errorCount,
        p50Ms: 0,
        p95Ms: 0,
        p99Ms: 0,
        recentSampleCount: 0,
      };
    }
    const sorted = [...this.latenciesMs].sort((a, b) => a - b);
    const pick = (q: number) =>
      Number((sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * q))] ?? 0).toFixed(2));
    return {
      totalRequests: this.totalRequests,
      errorCount: this.errorCount,
      p50Ms: pick(0.5),
      p95Ms: pick(0.95),
      p99Ms: pick(0.99),
      recentSampleCount: sorted.length,
    };
  }
}

@Injectable()
export class CorrelationLoggingMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP');

  constructor(private readonly metrics: SystemMetricsService) {}

  use(req: Request, res: Response, next: NextFunction): void {
    const correlationId =
      (req.headers['x-request-id'] as string | undefined) || crypto.randomUUID();
    req.headers['x-request-id'] = correlationId;
    res.setHeader('x-request-id', correlationId);

    const startHr = process.hrtime.bigint();
    res.on('finish', () => {
      const durationMs = Number(process.hrtime.bigint() - startHr) / 1_000_000;
      this.metrics.recordRequest(durationMs, res.statusCode);
      if (process.env.NODE_ENV !== 'test') {
        this.logger.log(
          JSON.stringify({
            requestId: correlationId,
            method: req.method,
            path: req.originalUrl,
            status: res.statusCode,
            durationMs: Number(durationMs.toFixed(2)),
          }),
        );
      }
    });

    next();
  }
}
