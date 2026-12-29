import { InvalidInputError, NotFoundError } from '@/shared/domain/errors/domain.error';
import { TICKET_TITLE_MAX_LENGTH } from '../constants/ticket.constants';

export class TicketNotFoundError extends NotFoundError {
  readonly code = 'TICKET.NOT_FOUND';

  constructor() {
    super('Ticket not found');
  }
}

export class TicketTitleRequiredError extends InvalidInputError {
  readonly code = 'TICKET.TITLE_REQUIRED';

  constructor() {
    super('Ticket title is required');
  }
}

export class TicketTitleTooLongError extends InvalidInputError {
  readonly code = 'TICKET.TITLE_TOO_LONG';

  constructor() {
    super(`Ticket title must be at most ${TICKET_TITLE_MAX_LENGTH} characters`, {
      maxLength: TICKET_TITLE_MAX_LENGTH,
    });
  }
}

export class InvalidTicketDueDateError extends InvalidInputError {
  readonly code = 'TICKET.INVALID_DUE_DATE';

  constructor() {
    super('Due date does not exist');
  }
}

export class InvalidTicketPositionError extends InvalidInputError {
  readonly code = 'TICKET.INVALID_POSITION';

  constructor() {
    super('Position must be a non-negative integer');
  }
}
