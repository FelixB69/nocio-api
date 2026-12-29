import { ValueObject } from '@/shared/domain/value-object';
import { TABLE_MAX_SEATS, TABLE_MIN_SEATS } from '../constants/seating.constants';
import { InvalidSeatCountError } from '../errors/seating.errors';

export class SeatCount extends ValueObject<number> {
  static create(raw: number): SeatCount {
    const isValid = Number.isInteger(raw) && raw >= TABLE_MIN_SEATS && raw <= TABLE_MAX_SEATS;
    if (!isValid) throw new InvalidSeatCountError();
    return new SeatCount(raw);
  }
}
