import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from "@nestjs/common";
import type { Request, Response } from "express";

/**
 * Consistent API error shape for every failure:
 * { statusCode, message, error, path, timestamp }
 * The web client reads `message`; keep that field stable.
 */
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const req = ctx.getRequest<Request>();

    const status =
      exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;

    let message: string | string[] = "Internal server error";
    let error = "Internal Server Error";

    if (exception instanceof HttpException) {
      const body = exception.getResponse();
      if (typeof body === "string") {
        message = body;
      } else if (body && typeof body === "object") {
        const record = body as Record<string, unknown>;
        if (typeof record.message === "string" || Array.isArray(record.message)) {
          message = record.message as string | string[];
        } else if (record.fieldErrors || record.formErrors) {
          // Zod flatten() output passed to BadRequestException.
          message = "Validation failed";
          error = "Bad Request";
          res.status(status).json({
            statusCode: status,
            message,
            error,
            details: record,
            path: req.url.split("?")[0],
            timestamp: new Date().toISOString(),
          });
          return;
        }
        if (typeof record.error === "string") error = record.error;
      }
      if (error === "Internal Server Error") error = exception.name.replace(/Exception$/, "");
    } else {
      this.logger.error(exception instanceof Error ? exception.stack : String(exception));
    }

    res.status(status).json({
      statusCode: status,
      message,
      error,
      path: req.url.split("?")[0],
      timestamp: new Date().toISOString(),
    });
  }
}
