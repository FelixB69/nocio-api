/** Base of every business error. The global filter maps each family to an HTTP status. */
export abstract class DomainError extends Error {
  abstract readonly code: string;

  constructor(
    message: string,
    readonly details?: Readonly<Record<string, unknown>>,
  ) {
    super(message);
    this.name = new.target.name;
  }
}

/** 400 */
export abstract class InvalidInputError extends DomainError {}

/** 404 */
export abstract class NotFoundError extends DomainError {}

/** 409 */
export abstract class ConflictError extends DomainError {}
