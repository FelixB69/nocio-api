import { InvalidAmountError } from './errors/invalid-amount.error';
import { ValueObject } from './value-object';

export const AMOUNT_MAX_IN_CENTS = 100_000_000;

export class AmountInCents extends ValueObject<number> {
  static create(raw: number): AmountInCents {
    const isValid = Number.isInteger(raw) && raw >= 0 && raw <= AMOUNT_MAX_IN_CENTS;
    if (!isValid) throw new InvalidAmountError(AMOUNT_MAX_IN_CENTS);
    return new AmountInCents(raw);
  }

  static createOrNull(raw: number | null): AmountInCents | null {
    return raw === null ? null : AmountInCents.create(raw);
  }
}
