import { isCalendarDay } from '@/shared/domain/is-calendar-day';
import { ValueObject } from '@/shared/domain/value-object';
import { InvalidTicketDueDateError } from '../errors/ticket.errors';

export class TicketDueDate extends ValueObject<string> {
  static create(raw: string): TicketDueDate {
    if (!isCalendarDay(raw)) throw new InvalidTicketDueDateError();
    return new TicketDueDate(raw);
  }
}
