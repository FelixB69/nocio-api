import { InvalidInputError, NotFoundError } from '@/shared/domain/errors/domain.error';
import { TICKET_TITLE_MAX_LENGTH } from '../constants/ticket.constants';

export class TicketNotFoundError extends NotFoundError {
  readonly code = 'TICKET.NOT_FOUND';

  constructor() {
    super("Ce ticket n'existe pas.");
  }
}

export class TicketTitleRequiredError extends InvalidInputError {
  readonly code = 'TICKET.TITLE_REQUIRED';

  constructor() {
    super('Le titre est obligatoire.');
  }
}

export class TicketTitleTooLongError extends InvalidInputError {
  readonly code = 'TICKET.TITLE_TOO_LONG';

  constructor() {
    super(`Le titre ne peut pas dépasser ${TICKET_TITLE_MAX_LENGTH} caractères.`, {
      maxLength: TICKET_TITLE_MAX_LENGTH,
    });
  }
}

export class InvalidTicketPositionError extends InvalidInputError {
  readonly code = 'TICKET.INVALID_POSITION';

  constructor() {
    super('La position doit être un entier positif ou nul.');
  }
}
