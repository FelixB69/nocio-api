import { describe, expect, it } from 'vitest';
import { InvalidWeddingDateError } from '../errors/wedding.errors';
import { WeddingDate } from '../value-objects/wedding-date';

describe('WeddingDate', () => {
  it('should keep the day, given a day of the calendar', () => {
    expect(WeddingDate.create('2027-06-19').value).toBe('2027-06-19');
  });

  it('should be refused, given a day that does not exist', () => {
    expect(() => WeddingDate.create('2027-06-31')).toThrow(InvalidWeddingDateError);
  });
});
