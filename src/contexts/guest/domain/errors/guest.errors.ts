import { InvalidInputError, NotFoundError } from '@/shared/domain/errors/domain.error';
import {
  GUEST_GROUP_MAX_SIZE,
  GUEST_GROUP_NAME_MAX_LENGTH,
  GUEST_NAME_MAX_LENGTH,
} from '../constants/guest.constants';

export class GuestGroupNotFoundError extends NotFoundError {
  readonly code = 'GUEST_GROUP.NOT_FOUND';

  constructor() {
    super('Guest group not found');
  }
}

export class GuestGroupNameRequiredError extends InvalidInputError {
  readonly code = 'GUEST_GROUP.NAME_REQUIRED';

  constructor() {
    super('Guest group name is required');
  }
}

export class GuestGroupNameTooLongError extends InvalidInputError {
  readonly code = 'GUEST_GROUP.NAME_TOO_LONG';

  constructor() {
    super(`Guest group name must be at most ${GUEST_GROUP_NAME_MAX_LENGTH} characters`, {
      maxLength: GUEST_GROUP_NAME_MAX_LENGTH,
    });
  }
}

export class GuestGroupEmptyError extends InvalidInputError {
  readonly code = 'GUEST_GROUP.EMPTY';

  constructor() {
    super('A guest group must have at least one guest');
  }
}

export class GuestGroupTooLargeError extends InvalidInputError {
  readonly code = 'GUEST_GROUP.TOO_LARGE';

  constructor() {
    super(`A guest group must have at most ${GUEST_GROUP_MAX_SIZE} guests`, {
      maxSize: GUEST_GROUP_MAX_SIZE,
    });
  }
}

export class GuestNotFoundError extends NotFoundError {
  readonly code = 'GUEST.NOT_FOUND';

  constructor() {
    super('Guest not found in this group');
  }
}

export class GuestNameRequiredError extends InvalidInputError {
  readonly code = 'GUEST.NAME_REQUIRED';

  constructor() {
    super('Guest name is required');
  }
}

export class GuestNameTooLongError extends InvalidInputError {
  readonly code = 'GUEST.NAME_TOO_LONG';

  constructor() {
    super(`Guest name must be at most ${GUEST_NAME_MAX_LENGTH} characters`, {
      maxLength: GUEST_NAME_MAX_LENGTH,
    });
  }
}
