import { describe, expect, it } from 'vitest';
import { InvalidTicketPositionError } from '../errors/ticket.errors';
import type { Ticket } from '../models/ticket';
import { TicketReorderingService } from '../services/ticket-reordering.service';
import { TicketStatus } from '../types/ticket-status';
import { NOW, YESTERDAY, aColumn } from './ticket-fixtures';

const { TODO, IN_PROGRESS, DONE } = TicketStatus;
const service = new TicketReorderingService();

/** Titles of a column by position; fails if the positions are not 0..n-1. */
function read(tickets: Ticket[], status: TicketStatus): string[] {
  const column = tickets
    .map((ticket) => ticket.toSnapshot())
    .filter((ticket) => ticket.status === status)
    .sort((left, right) => left.position - right.position);
  expect(column.map((ticket) => ticket.position)).toEqual(column.map((_, index) => index));
  return column.map((ticket) => ticket.title);
}

const titles = (tickets: Ticket[]) => tickets.map((ticket) => ticket.title.value).sort();

describe('TicketReorderingService.move', () => {
  describe('within a column', () => {
    it.each([
      ['up to the top', 'D', 0, ['D', 'A', 'B', 'C']],
      ['up by one', 'C', 1, ['A', 'C', 'B', 'D']],
      ['down to the bottom', 'A', 3, ['B', 'C', 'D', 'A']],
      ['down by one', 'B', 2, ['A', 'C', 'B', 'D']],
    ])('should shift the tickets in between, given a move %s', (_, title, position, expected) => {
      const column = aColumn(TODO, ['A', 'B', 'C', 'D']);
      const ticket = column.find((candidate) => candidate.title.value === title)!;

      service.move({ ticket, tickets: column, status: TODO, position, now: NOW });

      expect(read(column, TODO)).toEqual(expected);
    });

    it('should return only the tickets whose position changed, given a short move', () => {
      const column = aColumn(TODO, ['A', 'B', 'C', 'D']);

      const changed = service.move({
        ticket: column[1]!,
        tickets: column,
        status: TODO,
        position: 2,
        now: NOW,
      });

      expect(titles(changed)).toEqual(['B', 'C']);
    });

    it('should change nothing, given the current position', () => {
      const column = aColumn(TODO, ['A', 'B', 'C']);

      const changed = service.move({
        ticket: column[1]!,
        tickets: column,
        status: TODO,
        position: 1,
        now: NOW,
      });

      expect(changed).toEqual([]);
      expect(read(column, TODO)).toEqual(['A', 'B', 'C']);
      expect(column[1]!.pullDomainEvents()).toEqual([]);
    });

    it('should change nothing, given the only ticket of a column', () => {
      const column = aColumn(TODO, ['A']);

      const changed = service.move({
        ticket: column[0]!,
        tickets: column,
        status: TODO,
        position: 5,
        now: NOW,
      });

      expect(changed).toEqual([]);
    });
  });

  describe('to another column', () => {
    it.each([
      ['the top', 0, ['B', 'X', 'Y']],
      ['the middle', 1, ['X', 'B', 'Y']],
      ['the bottom', 2, ['X', 'Y', 'B']],
    ])('should close the gap and make room, given %s of the column', (_, position, expected) => {
      const tickets = [...aColumn(TODO, ['A', 'B', 'C']), ...aColumn(IN_PROGRESS, ['X', 'Y'])];

      service.move({ ticket: tickets[1]!, tickets, status: IN_PROGRESS, position, now: NOW });

      expect(read(tickets, TODO)).toEqual(['A', 'C']);
      expect(read(tickets, IN_PROGRESS)).toEqual(expected);
    });

    it('should place the ticket first, given an empty column', () => {
      const tickets = aColumn(TODO, ['A', 'B']);

      service.move({ ticket: tickets[0]!, tickets, status: DONE, position: 0, now: NOW });

      expect(read(tickets, TODO)).toEqual(['B']);
      expect(read(tickets, DONE)).toEqual(['A']);
    });

    it('should leave the source column empty, given its only ticket', () => {
      const tickets = [...aColumn(TODO, ['A']), ...aColumn(DONE, ['X'])];

      service.move({ ticket: tickets[0]!, tickets, status: DONE, position: 0, now: NOW });

      expect(read(tickets, TODO)).toEqual([]);
      expect(read(tickets, DONE)).toEqual(['A', 'X']);
    });

    it('should return the shifted tickets of both columns, given a move to the top', () => {
      const tickets = [...aColumn(TODO, ['A', 'B', 'C']), ...aColumn(DONE, ['X'])];

      const changed = service.move({
        ticket: tickets[1]!,
        tickets,
        status: DONE,
        position: 0,
        now: NOW,
      });

      expect(titles(changed)).toEqual(['B', 'C', 'X']);
    });
  });

  describe('out of bounds', () => {
    it.each([
      ['the same column', TODO, ['B', 'C', 'A'], []],
      ['another column', DONE, ['B', 'C'], ['X', 'A']],
    ])('should clamp to the bottom, given a too large position in %s', (_, status, todo, done) => {
      const tickets = [
        ...aColumn(TODO, ['A', 'B', 'C']),
        ...(status === DONE ? aColumn(DONE, ['X']) : []),
      ];

      service.move({ ticket: tickets[0]!, tickets, status, position: 99, now: NOW });

      expect(read(tickets, TODO)).toEqual(todo);
      expect(read(tickets, DONE)).toEqual(done);
    });

    it.each([-1, 1.5, Number.NaN])(
      'should reject the move and leave the column as is, given position %s',
      (position) => {
        const tickets = aColumn(TODO, ['A', 'B']);

        const move = () =>
          service.move({ ticket: tickets[0]!, tickets, status: TODO, position, now: NOW });

        expect(move).toThrow(InvalidTicketPositionError);
        expect(read(tickets, TODO)).toEqual(['A', 'B']);
      },
    );
  });

  it('should order by position, given tickets loaded in any order', () => {
    const tickets = aColumn(TODO, ['A', 'B', 'C']).reverse();

    service.move({ ticket: tickets[0]!, tickets, status: TODO, position: 0, now: NOW });

    expect(read(tickets, TODO)).toEqual(['C', 'A', 'B']);
  });

  it('should emit an event and touch updatedAt for the moved ticket only, given shifted neighbours', () => {
    const [first, second] = aColumn(TODO, ['A', 'B']) as [Ticket, Ticket];

    service.move({ ticket: second, tickets: [first, second], status: TODO, position: 0, now: NOW });

    expect(second.pullDomainEvents()).toHaveLength(1);
    expect(second.toSnapshot().updatedAt).toEqual(NOW);
    expect(first.pullDomainEvents()).toEqual([]);
    expect(first.toSnapshot().updatedAt).toEqual(YESTERDAY);
  });
});

describe('TicketReorderingService.closeGap', () => {
  it('should shift only the tickets below, given a removed ticket', () => {
    const column = aColumn(TODO, ['A', 'B', 'C', 'D']);

    const changed = service.closeGap(column[1]!, column);

    expect(titles(changed)).toEqual(['C', 'D']);
    expect(read([column[0]!, ...changed], TODO)).toEqual(['A', 'C', 'D']);
  });

  it('should change nothing, given the last ticket of the column', () => {
    const column = aColumn(TODO, ['A', 'B']);

    const changed = service.closeGap(column[1]!, column);

    expect(changed).toEqual([]);
  });
});
