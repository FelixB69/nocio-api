import { ConflictError, NotFoundError } from '@/shared/domain/errors/domain.error';

export class WeddingNotFoundError extends NotFoundError {
  readonly code = 'WEDDING.NOT_FOUND';

  constructor() {
    super("Vous n'avez pas encore de mariage.");
  }
}

export class InvitationNotFoundError extends NotFoundError {
  readonly code = 'WEDDING.INVITATION_NOT_FOUND';

  constructor() {
    super("Cette invitation n'existe pas.");
  }
}

export class WeddingAlreadyJoinedError extends ConflictError {
  readonly code = 'WEDDING.ALREADY_JOINED';

  constructor() {
    super('Vous avez déjà un mariage.');
  }
}
