import { CallHandler, ExecutionContext, Injectable, Logger, NestInterceptor } from "@nestjs/common";
import type { Request, Response } from "express";
import { Observable, tap } from "rxjs";

/** One structured log line per request: METHOD path status durationMs. */
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger("HTTP");

  intercept(ctx: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = ctx.switchToHttp().getRequest<Request>();
    const res = ctx.switchToHttp().getResponse<Response>();
    const startedAt = Date.now();
    return next.handle().pipe(
      tap({
        next: () => this.log(req, res.statusCode, startedAt),
        error: (err: { status?: number }) => this.log(req, err.status ?? 500, startedAt),
      }),
    );
  }

  private log(req: Request, status: number, startedAt: number): void {
    const ms = Date.now() - startedAt;
    // Path only: query strings can carry buyer email / order ids.
    const line = `${req.method} ${req.url.split("?")[0]} ${status} ${ms}ms`;
    if (status >= 500) this.logger.error(line);
    else if (status >= 400) this.logger.warn(line);
    else this.logger.log(line);
  }
}
