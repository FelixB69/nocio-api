import { describe, expect, it } from 'vitest';
import { AMOUNT_MAX_IN_CENTS, AmountInCents } from '../amount-in-cents';
import { InvalidAmountError } from '../errors/invalid-amount.error';

describe('AmountInCents', () => {
  it.each([0, 8_550, AMOUNT_MAX_IN_CENTS])('should keep the amount, given %i cents', (cents) => {
    expect(AmountInCents.create(cents).value).toBe(cents);
  });

  it.each([-1, 85.5, AMOUNT_MAX_IN_CENTS + 1, Number.NaN])(
    'should be refused, given %d cents',
    (cents) => {
      expect(() => AmountInCents.create(cents)).toThrow(InvalidAmountError);
    },
  );
});
