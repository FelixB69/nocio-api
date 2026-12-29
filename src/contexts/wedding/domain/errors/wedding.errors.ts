import {
  ConflictError,
  InvalidInputError,
  NotFoundError,
} from '@/shared/domain/errors/domain.error';

export class WeddingNotFoundError extends NotFoundError {
  readonly code = 'WEDDING.NOT_FOUND';

  constructor() {
    super('User has no wedding yet');
  }
}

export class InvitationNotFoundError extends NotFoundError {
  readonly code = 'WEDDING.INVITATION_NOT_FOUND';

  constructor() {
    super('Invitation not found');
  }
}

export class InvalidWeddingDateError extends InvalidInputError {
  readonly code = 'WEDDING.INVALID_DATE';

  constructor() {
    super('Wedding date does not exist');
  }
}

export class WeddingAlreadyJoinedError extends ConflictError {
  readonly code = 'WEDDING.ALREADY_JOINED';

  constructor() {
    super('User already has a wedding');
  }
}
