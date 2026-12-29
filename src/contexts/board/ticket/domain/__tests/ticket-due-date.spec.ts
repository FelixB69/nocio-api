import { describe, expect, it } from 'vitest';
import { InvalidTicketDueDateError } from '../errors/ticket.errors';
import { TicketDueDate } from '../value-objects/ticket-due-date';

describe('TicketDueDate', () => {
  it.each(['2027-06-19', '2020-01-01'])('should keep the day, given %s', (day) => {
    expect(TicketDueDate.create(day).value).toBe(day);
  });

  it('should be refused, given a day that does not exist', () => {
    expect(() => TicketDueDate.create('2027-06-31')).toThrow(InvalidTicketDueDateError);
  });
});
