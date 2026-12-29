import { describe, expect, it } from 'vitest';
import { isCalendarDay } from '../is-calendar-day';

describe('isCalendarDay', () => {
  it.each(['2027-06-19', '2028-02-29'])('should accept the day, given %s', (day) => {
    expect(isCalendarDay(day)).toBe(true);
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
  ])('should refuse the day, given "%s"', (day) => {
    expect(isCalendarDay(day)).toBe(false);
  });
});
