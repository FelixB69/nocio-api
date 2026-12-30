import { InvalidInputError } from './domain.error';

export class InvalidAmountError extends InvalidInputError {
  readonly code = 'AMOUNT.INVALID';

  constructor(maxInCents: number) {
    super(`An amount must be a whole number of cents between 0 and ${maxInCents}`, { maxInCents });
  }
}
