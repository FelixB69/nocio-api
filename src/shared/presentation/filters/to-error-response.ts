import { HttpException, HttpStatus } from '@nestjs/common';
import {
  ConflictError,
  DomainError,
  InvalidInputError,
  NotFoundError,
} from '@/shared/domain/errors/domain.error';
import type { ErrorResponse } from '../dtos/error.response';
import { ValidationFailedException } from '../pipes/validation.pipe';

interface HttpError {
  readonly status: number;
  readonly body: ErrorResponse;
}

const INTERNAL_ERROR: HttpError = {
  status: HttpStatus.INTERNAL_SERVER_ERROR,
  body: { code: 'INTERNAL_ERROR', message: 'Une erreur interne est survenue.' },
};

const GENERIC_BODIES: Partial<Record<number, ErrorResponse>> = {
  [HttpStatus.UNAUTHORIZED]: {
    code: 'AUTH.UNAUTHENTICATED',
    message: 'Vous devez être connecté.',
  },
  [HttpStatus.NOT_FOUND]: { code: 'ROUTE.NOT_FOUND', message: "Cette route n'existe pas." },
  [HttpStatus.PAYLOAD_TOO_LARGE]: {
    code: 'REQUEST.TOO_LARGE',
    message: 'La requête est trop volumineuse.',
  },
};
const MALFORMED: ErrorResponse = {
  code: 'REQUEST.MALFORMED',
  message: 'La requête est mal formée.',
};

export function toErrorResponse(exception: unknown): HttpError {
  if (exception instanceof DomainError) {
    const { code, message, details } = exception;
    return {
      status: domainStatus(exception),
      body: { code, message, ...(details && { details }) },
    };
  }
  if (exception instanceof ValidationFailedException) {
    return { status: exception.getStatus(), body: exception.body };
  }
  const status = clientErrorStatus(exception);
  return status === undefined
    ? INTERNAL_ERROR
    : { status, body: GENERIC_BODIES[status] ?? MALFORMED };
}

function domainStatus(error: DomainError): number {
  if (error instanceof InvalidInputError) return HttpStatus.BAD_REQUEST;
  if (error instanceof NotFoundError) return HttpStatus.NOT_FOUND;
  if (error instanceof ConflictError) return HttpStatus.CONFLICT;
  return HttpStatus.INTERNAL_SERVER_ERROR;
}

/** The errors of the Express body parser are not `HttpException`s but do have a `status`. */
function clientErrorStatus(exception: unknown): number | undefined {
  if (!(exception instanceof Error)) return undefined;
  const status =
    exception instanceof HttpException
      ? exception.getStatus()
      : 'status' in exception && exception.status;
  return typeof status === 'number' && status >= 400 && status < 500 ? status : undefined;
}
