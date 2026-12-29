import { BadRequestException, ValidationPipe } from '@nestjs/common';
import type { ValidationError } from 'class-validator';
import type { ErrorResponse } from '../dtos/error.response';

export class ValidationFailedException extends BadRequestException {
  readonly body: ErrorResponse;

  constructor(errors: ValidationError[]) {
    super();
    this.body = {
      code: 'REQUEST.VALIDATION_FAILED',
      message: 'Validation failed',
      details: Object.fromEntries(describeFields(errors)),
    };
  }
}

function describeFields(errors: ValidationError[], parent = ''): [string, string[]][] {
  return errors.flatMap(({ property, constraints, children = [] }) => {
    const field = parent + property;
    const nested = describeFields(children, `${field}.`);
    return constraints ? [[field, Object.values(constraints)], ...nested] : nested;
  });
}

export const createValidationPipe = () =>
  new ValidationPipe({
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: true,
    exceptionFactory: (errors) => new ValidationFailedException(errors),
  });
