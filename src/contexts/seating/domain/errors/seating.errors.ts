import {
  ConflictError,
  InvalidInputError,
  NotFoundError,
} from '@/shared/domain/errors/domain.error';
import {
  TABLE_MAX_SEATS,
  TABLE_MIN_SEATS,
  TABLE_NAME_MAX_LENGTH,
} from '../constants/seating.constants';

export class TableNotFoundError extends NotFoundError {
  readonly code = 'TABLE.NOT_FOUND';

  constructor() {
    super('Table not found');
  }
}

export class TableNameRequiredError extends InvalidInputError {
  readonly code = 'TABLE.NAME_REQUIRED';

  constructor() {
    super('Table name is required');
  }
}

export class TableNameTooLongError extends InvalidInputError {
  readonly code = 'TABLE.NAME_TOO_LONG';

  constructor() {
    super(`Table name must be at most ${TABLE_NAME_MAX_LENGTH} characters`, {
      maxLength: TABLE_NAME_MAX_LENGTH,
    });
  }
}

export class InvalidSeatCountError extends InvalidInputError {
  readonly code = 'TABLE.INVALID_SEAT_COUNT';

  constructor() {
    super(`A table must have between ${TABLE_MIN_SEATS} and ${TABLE_MAX_SEATS} seats`, {
      minSeats: TABLE_MIN_SEATS,
      maxSeats: TABLE_MAX_SEATS,
    });
  }
}

export class NotEnoughSeatsError extends ConflictError {
  readonly code = 'TABLE.NOT_ENOUGH_SEATS';

  constructor(seatCount: number, neededSeats: number) {
    super(`This table has ${seatCount} seats and ${neededSeats} are needed`, {
      seatCount,
      neededSeats,
    });
  }
}

export class CoupleTableAlreadyExistsError extends ConflictError {
  readonly code = 'TABLE.COUPLE_TABLE_ALREADY_EXISTS';

  constructor() {
    super('The couple already has a table');
  }
}

export class DeclinedGuestError extends ConflictError {
  readonly code = 'TABLE.GUEST_DECLINED';

  constructor() {
    super('A guest who declined cannot be seated');
  }
}

export class SeatedGuestNotFoundError extends NotFoundError {
  readonly code = 'TABLE.GUEST_NOT_FOUND';

  constructor() {
    super('Guest to seat not found');
  }
}
