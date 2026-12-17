import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from "@nestjs/common";
import { Response } from "express";
import { ErrorCode } from "./types.js";

@Catch()
export class ResponseExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const response: Response = context.getResponse();

    const status = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;

    const exceptionResponse = exception instanceof HttpException ? exception.getResponse() : {};

    const body =
      typeof exceptionResponse === "object"
        ? (exceptionResponse as Record<string, unknown>)
        : {};

    const rawMessage = typeof exceptionResponse === "string" ? exceptionResponse : body["message"];

    const details = Array.isArray(rawMessage) ? rawMessage : undefined;

    const message = typeof rawMessage === "string" ? rawMessage : details ? "Validation failed" : "Request failed";

    const code = typeof body["code"] === "string" ? body["code"] : this.getErrorCode(status);

    response.status(status).json({
      code,
      message,
      ...(details ? { details } : {})
    });
  }

  private getErrorCode(status: number): string {
    switch (status) {
      case 400:
        return ErrorCode.BAD_REQUEST;
      case 401:
        return ErrorCode.UNAUTHORIZED;
      case 403:
        return ErrorCode.FORBIDDEN;
      case 404:
        return ErrorCode.NOT_FOUND;
      case 409:
        return ErrorCode.CONFLICT;
      case 413:
        return ErrorCode.PLAYLOAD_TOO_LARGE
      case 415:
        return ErrorCode.UNSUPPORTED_MEDIA_TYPE
      default:
        return ErrorCode.INTERNAL_ERROR;
    }
  }
}
