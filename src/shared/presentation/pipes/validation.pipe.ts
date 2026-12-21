import { BadRequestException, ValidationPipe } from '@nestjs/common';
import type { ValidationError } from 'class-validator';
import type { ErrorResponse } from '../dtos/error.response';

export class ValidationFailedException extends BadRequestException {
  readonly body: ErrorResponse;

  constructor(errors: ValidationError[]) {
    super();
    this.body = {
      code: 'REQUEST.VALIDATION_FAILED',
      message: 'La requête est invalide.',
      details: Object.fromEntries(
        errors.map(({ property, constraints }) => [property, Object.values(constraints ?? {})]),
      ),
    };
  }
}

/** Checks the shape of the input only: the business rules are in the domain. */
export const createValidationPipe = () =>
  new ValidationPipe({
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: true,
    exceptionFactory: (errors) => new ValidationFailedException(errors),
  });
