import { ValueObject } from '@/shared/domain/value-object';
import { InvalidWeddingDateError } from '../errors/wedding.errors';

/** A calendar day (`2027-06-19`), without a time zone. */
export class WeddingDate extends ValueObject<string> {
  static create(raw: string): WeddingDate {
    if (!isCalendarDay(raw)) throw new InvalidWeddingDateError();
    return new WeddingDate(raw);
  }
}

function isCalendarDay(raw: string): boolean {
  if (!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(raw)) return false;
  const date = new Date(`${raw}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(raw);
}
