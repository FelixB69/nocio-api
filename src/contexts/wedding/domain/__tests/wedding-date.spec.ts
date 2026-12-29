import { describe, expect, it } from 'vitest';
import { InvalidWeddingDateError } from '../errors/wedding.errors';
import { WeddingDate } from '../value-objects/wedding-date';

describe('WeddingDate', () => {
  it.each(['2027-06-19', '2028-02-29'])('should keep the day, given %s', (day) => {
    expect(WeddingDate.create(day).value).toBe(day);
  });

  it.each([
    '2027-02-29',
    '2027-06-31',
    '2027-13-01',
    '0000-01-01',
    '20270-06-19',
    '19/06/2027',
    '2027-06-19T12:00:00Z',
    '',
  ])('should be refused, given "%s"', (day) => {
    expect(() => WeddingDate.create(day)).toThrow(InvalidWeddingDateError);
  });
});
