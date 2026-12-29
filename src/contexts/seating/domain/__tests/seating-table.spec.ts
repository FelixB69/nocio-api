import { describe, expect, it } from 'vitest';
import {
  InvalidSeatCountError,
  NotEnoughSeatsError,
  TableNameRequiredError,
  TableNameTooLongError,
} from '../errors/seating.errors';
import { TableCreated } from '../events/table-created.event';
import { TableDeleted } from '../events/table-deleted.event';
import { TableGuestsChanged } from '../events/table-guests-changed.event';
import { TableUpdated } from '../events/table-updated.event';
import { SeatingTable, type NewTable } from '../models/seating-table';

const WEDDING_ID = '00000000-0000-4000-8000-000000000001';
const JO = '00000000-0000-4000-8000-00000000000a';
const HENRI = '00000000-0000-4000-8000-00000000000b';
const PAUL = '00000000-0000-4000-8000-00000000000c';
const YESTERDAY = new Date('2027-01-01T10:00:00Z');
const NOW = new Date('2027-01-02T10:00:00Z');

const create = (table: Partial<NewTable> = {}) =>
  SeatingTable.create(
    { weddingId: WEDDING_ID, name: 'Lilas', seatCount: 8, isCoupleTable: false, ...table },
    YESTERDAY,
  );

function existing(table: Partial<NewTable> = {}, ...guestIds: string[]) {
  const existingTable = create(table);
  existingTable.seatGuests(guestIds, YESTERDAY);
  existingTable.pullDomainEvents();
  return existingTable;
}

describe('SeatingTable.create', () => {
  it('should start empty, given a name and a number of seats', () => {
    const table = create({ name: ' Lilas ' });

    expect(table.toSnapshot()).toEqual({
      id: table.id.value,
      weddingId: WEDDING_ID,
      name: 'Lilas',
      seatCount: 8,
      isCoupleTable: false,
      guestIds: [],
      createdAt: YESTERDAY,
      updatedAt: YESTERDAY,
    });
    expect(table.pullDomainEvents()).toEqual([
      new TableCreated(table.id.value, WEDDING_ID, YESTERDAY),
    ]);
  });

  it.each([
    ['a blank name', { name: ' ' }, TableNameRequiredError],
    ['a name of 21 characters', { name: 'a'.repeat(21) }, TableNameTooLongError],
    ['one seat', { seatCount: 1 }, InvalidSeatCountError],
    ['21 seats', { seatCount: 21 }, InvalidSeatCountError],
    ['half a seat', { seatCount: 7.5 }, InvalidSeatCountError],
  ])('should be refused, given %s', (_, table, error) => {
    expect(() => create(table)).toThrow(error);
  });

  it.each([2, 20])('should be accepted, given %i seats', (seatCount) => {
    expect(create({ seatCount }).toSnapshot().seatCount).toBe(seatCount);
  });
});

describe('SeatingTable.seatGuests', () => {
  it('should add the guests after the others, given enough free seats', () => {
    const table = existing({}, JO);

    table.seatGuests([HENRI, PAUL], NOW);

    expect(table.toSnapshot()).toMatchObject({ guestIds: [JO, HENRI, PAUL], updatedAt: NOW });
    expect(table.pullDomainEvents()).toEqual([
      new TableGuestsChanged(table.id.value, WEDDING_ID, NOW),
    ]);
  });

  it('should fill the table, given as many guests as seats', () => {
    const table = existing({ seatCount: 2 });

    table.seatGuests([JO, HENRI], NOW);

    expect(table.toSnapshot().guestIds).toEqual([JO, HENRI]);
  });

  it('should seat nobody, given more guests than free seats', () => {
    const table = existing({ seatCount: 2 }, JO);

    expect(() => table.seatGuests([HENRI, PAUL], NOW)).toThrow(NotEnoughSeatsError);

    expect(table.toSnapshot()).toMatchObject({ guestIds: [JO], updatedAt: YESTERDAY });
    expect(table.pullDomainEvents()).toEqual([]);
  });

  it('should keep two seats for the couple, given their table', () => {
    const table = existing({ seatCount: 3, isCoupleTable: true });

    table.seatGuests([JO], NOW);

    expect(() => table.seatGuests([HENRI], NOW)).toThrow(NotEnoughSeatsError);
  });

  it('should change nothing, given a guest already at this table', () => {
    const table = existing({ seatCount: 2 }, JO, HENRI);

    table.seatGuests([HENRI], NOW);

    expect(table.toSnapshot()).toMatchObject({ guestIds: [JO, HENRI], updatedAt: YESTERDAY });
    expect(table.pullDomainEvents()).toEqual([]);
  });

  it('should seat a guest once, given the same id twice', () => {
    const table = existing();

    table.seatGuests([JO, JO], NOW);

    expect(table.toSnapshot().guestIds).toEqual([JO]);
  });
});

describe('SeatingTable.removeGuests', () => {
  it('should free the seat, given a seated guest', () => {
    const table = existing({}, JO, HENRI);

    table.removeGuests([JO], NOW);

    expect(table.toSnapshot()).toMatchObject({ guestIds: [HENRI], updatedAt: NOW });
    expect(table.pullDomainEvents()).toEqual([
      new TableGuestsChanged(table.id.value, WEDDING_ID, NOW),
    ]);
  });

  it('should change nothing, given a guest who is not at this table', () => {
    const table = existing({}, JO);

    table.removeGuests([PAUL], NOW);

    expect(table.toSnapshot()).toMatchObject({ guestIds: [JO], updatedAt: YESTERDAY });
    expect(table.pullDomainEvents()).toEqual([]);
  });
});

describe('SeatingTable.update', () => {
  it('should change the given fields only, given a name', () => {
    const table = existing({ isCoupleTable: true }, JO);

    table.update({ name: 'Roses' }, NOW);

    expect(table.toSnapshot()).toMatchObject({
      name: 'Roses',
      seatCount: 8,
      isCoupleTable: true,
      guestIds: [JO],
      updatedAt: NOW,
    });
    expect(table.pullDomainEvents()).toEqual([new TableUpdated(table.id.value, WEDDING_ID, NOW)]);
  });

  it('should change nothing, given the same values', () => {
    const table = existing();

    table.update({ name: 'Lilas', seatCount: 8, isCoupleTable: false }, NOW);

    expect(table.toSnapshot().updatedAt).toBe(YESTERDAY);
    expect(table.pullDomainEvents()).toEqual([]);
  });

  it('should accept fewer seats, given one for each seated guest', () => {
    const table = existing({}, JO, HENRI);

    table.update({ seatCount: 2 }, NOW);

    expect(table.toSnapshot().seatCount).toBe(2);
  });

  it.each([
    ['fewer seats than seated guests', { seatCount: 2 }],
    ['the couple and no seat left for them', { seatCount: 4, isCoupleTable: true }],
  ])('should keep the table as it is, given %s', (_, changes) => {
    const table = existing({}, JO, HENRI, PAUL);
    const before = table.toSnapshot();

    expect(() => table.update({ name: 'Roses', ...changes }, NOW)).toThrow(NotEnoughSeatsError);

    expect(table.toSnapshot()).toEqual(before);
  });
});

describe('SeatingTable.delete', () => {
  it('should tell it is deleted, given an existing table', () => {
    const table = existing();

    table.delete(NOW);

    expect(table.pullDomainEvents()).toEqual([new TableDeleted(table.id.value, WEDDING_ID, NOW)]);
  });
});
