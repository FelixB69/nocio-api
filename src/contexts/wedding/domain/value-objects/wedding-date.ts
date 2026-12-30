import { isCalendarDay } from '@/shared/domain/is-calendar-day';
import { ValueObject } from '@/shared/domain/value-object';
import { InvalidWeddingDateError } from '../errors/wedding.errors';

export class WeddingDate extends ValueObject<string> {
  static create(raw: string): WeddingDate {
    if (!isCalendarDay(raw)) throw new InvalidWeddingDateError();
    return new WeddingDate(raw);
  }

  static createOrNull(raw: string | null): WeddingDate | null {
    return raw === null ? null : WeddingDate.create(raw);
  }
}
