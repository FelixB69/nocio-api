import { beforeEach, describe, expect, it } from 'vitest';
import { GuestStatus } from '@/contexts/guest/domain/types/guest-status';
import {
  FakeWeddingTransaction,
  Journal,
  RecordingEventPublisher,
} from '@/shared/application/__tests/fakes';
import {
  CoupleTableAlreadyExistsError,
  DeclinedGuestError,
  NotEnoughSeatsError,
  SeatedGuestNotFoundError,
  TableNotFoundError,
} from '../../domain/errors/seating.errors';
import { TableCreated } from '../../domain/events/table-created.event';
import { TableDeleted } from '../../domain/events/table-deleted.event';
import { TableGuestsChanged } from '../../domain/events/table-guests-changed.event';
import { TableUpdated } from '../../domain/events/table-updated.event';
import { SeatingTable, type NewTable } from '../../domain/models/seating-table';
import { GuestAnswersInMemoryRepository } from '../../infrastructure/repositories/guest-answers-in-memory.repository';
import { SeatingTablesInMemoryRepository } from '../../infrastructure/repositories/seating-tables-in-memory.repository';
import { CreateTableCommand } from '../commands/create-table/create-table.command';
import { CreateTableHandler } from '../commands/create-table/create-table.handler';
import { DeleteTableCommand } from '../commands/delete-table/delete-table.command';
import { DeleteTableHandler } from '../commands/delete-table/delete-table.handler';
import { RemoveGuestFromTableCommand } from '../commands/remove-guest-from-table/remove-guest-from-table.command';
import { RemoveGuestFromTableHandler } from '../commands/remove-guest-from-table/remove-guest-from-table.handler';
import { SeatGuestsCommand } from '../commands/seat-guests/seat-guests.command';
import { SeatGuestsHandler } from '../commands/seat-guests/seat-guests.handler';
import { UpdateTableCommand } from '../commands/update-table/update-table.command';
import { UpdateTableHandler } from '../commands/update-table/update-table.handler';
import { TableSeatReleaser } from '../services/table-seat-releaser';

const WEDDING_ID = '00000000-0000-4000-8000-000000000001';
const OTHER_WEDDING_ID = '00000000-0000-4000-8000-000000000002';
const UNKNOWN_ID = '00000000-0000-4000-8000-00000000ffff';
const JO = '00000000-0000-4000-8000-00000000000a';
const HENRI = '00000000-0000-4000-8000-00000000000b';
const PAUL = '00000000-0000-4000-8000-00000000000c';
const EVE = '00000000-0000-4000-8000-00000000000e';
const LONG_AGO = new Date('2027-01-01T10:00:00Z');

const aTable = (table: Partial<NewTable>, ...guestIds: string[]) => {
  const created = SeatingTable.create(
    { weddingId: WEDDING_ID, name: 'Lilas', seatCount: 8, isCoupleTable: false, ...table },
    LONG_AGO,
  );
  created.seatGuests(guestIds, LONG_AGO);
  return created;
};

let journal: Journal;
let events: RecordingEventPublisher;
let transaction: FakeWeddingTransaction;
let tables: SeatingTablesInMemoryRepository;
let guestAnswers: GuestAnswersInMemoryRepository;
let lilacId: string;
let coupleTableId: string;

beforeEach(() => {
  journal = new Journal();
  events = new RecordingEventPublisher(journal);
  transaction = new FakeWeddingTransaction(journal);
  const lilac = aTable({ seatCount: 2 }, JO);
  const coupleTable = aTable({ name: 'Mariés', isCoupleTable: true });
  tables = new SeatingTablesInMemoryRepository([lilac, coupleTable]);
  lilacId = lilac.id.value;
  coupleTableId = coupleTable.id.value;
  guestAnswers = new GuestAnswersInMemoryRepository([
    { id: JO, weddingId: WEDDING_ID, status: GuestStatus.ATTENDING },
    { id: HENRI, weddingId: WEDDING_ID, status: GuestStatus.PENDING },
    { id: PAUL, weddingId: WEDDING_ID, status: GuestStatus.DECLINED },
    { id: EVE, weddingId: OTHER_WEDDING_ID, status: GuestStatus.ATTENDING },
  ]);
});

const guestIdsAt = (id: string) => tables.rows.get(id)?.seats.map(({ guestId }) => guestId);

describe('CreateTableHandler', () => {
  const execute = (weddingId: string, isCoupleTable: boolean) =>
    new CreateTableHandler(tables, transaction, events).execute(
      new CreateTableCommand(weddingId, { name: 'Roses', seatCount: 10, isCoupleTable }),
    );

  it('should store the table and return its id, given a name and seats', async () => {
    const id = await execute(WEDDING_ID, false);

    expect(tables.rows.get(id)).toMatchObject({ name: 'Roses', seatCount: 10, seats: [] });
    expect(events.events).toEqual([expect.any(TableCreated)]);
    expect(journal.entries).toEqual(['commit', 'publish']);
  });

  it('should refuse a second table for the couple, given one in the same wedding', async () => {
    await expect(execute(WEDDING_ID, true)).rejects.toThrow(CoupleTableAlreadyExistsError);

    expect(tables.rows.size).toBe(2);
  });

  it('should accept a table for the couple, given one in another wedding', async () => {
    const id = await execute(OTHER_WEDDING_ID, true);

    expect(tables.rows.get(id)?.isCoupleTable).toBe(true);
  });
});

describe('UpdateTableHandler', () => {
  const execute = (weddingId: string, id: string, changes: Partial<NewTable>) =>
    new UpdateTableHandler(tables, transaction, events).execute(
      new UpdateTableCommand(weddingId, id, changes),
    );

  it('should store the changes, given an existing table', async () => {
    await execute(WEDDING_ID, lilacId, { name: 'Roses', seatCount: 6 });

    expect(tables.rows.get(lilacId)).toMatchObject({ name: 'Roses', seatCount: 6 });
    expect(events.events).toEqual([expect.any(TableUpdated)]);
    expect(journal.entries).toEqual(['commit', 'publish']);
  });

  it('should refuse a second table for the couple, given another one', async () => {
    const changes = { seatCount: 8, isCoupleTable: true };

    await expect(execute(WEDDING_ID, lilacId, changes)).rejects.toThrow(
      CoupleTableAlreadyExistsError,
    );
  });

  it('should keep the table of the couple, given its own update', async () => {
    await execute(WEDDING_ID, coupleTableId, { name: 'Honneur', isCoupleTable: true });

    expect(tables.rows.get(coupleTableId)).toMatchObject({ name: 'Honneur', isCoupleTable: true });
  });

  it.each([
    ['an unknown table', WEDDING_ID, () => UNKNOWN_ID],
    ['the table of another wedding', OTHER_WEDDING_ID, () => lilacId],
  ])('should fail, given %s', async (_, weddingId, id) => {
    await expect(execute(weddingId, id(), { name: 'Roses' })).rejects.toThrow(TableNotFoundError);
  });
});

describe('SeatGuestsHandler', () => {
  const execute = (weddingId: string, id: string, ...guestIds: string[]) =>
    new SeatGuestsHandler(tables, guestAnswers, transaction, events).execute(
      new SeatGuestsCommand(weddingId, id, guestIds),
    );

  it('should seat the guest, given no answer yet', async () => {
    await execute(WEDDING_ID, lilacId, HENRI);

    expect(guestIdsAt(lilacId)).toEqual([JO, HENRI]);
    expect(events.events).toEqual([expect.any(TableGuestsChanged)]);
    expect(journal.entries).toEqual(['commit', 'publish']);
  });

  it('should free the previous seat, given a guest seated at another table', async () => {
    await execute(WEDDING_ID, coupleTableId, JO);

    expect(guestIdsAt(coupleTableId)).toEqual([JO]);
    expect(guestIdsAt(lilacId)).toEqual([]);
  });

  it('should recognize the guest, given an id in capital letters', async () => {
    await execute(WEDDING_ID, coupleTableId, JO.toUpperCase());

    expect(guestIdsAt(coupleTableId)).toEqual([JO]);
    expect(guestIdsAt(lilacId)).toEqual([]);
  });

  it('should leave the guest at the previous table, given a full one', async () => {
    await execute(WEDDING_ID, lilacId, HENRI);
    const small = aTable({ seatCount: 2, name: 'Petite' }, UNKNOWN_ID);
    await tables.save(small);

    await expect(execute(WEDDING_ID, small.id.value, JO, HENRI)).rejects.toThrow(
      NotEnoughSeatsError,
    );

    expect(guestIdsAt(lilacId)).toEqual([JO, HENRI]);
  });

  it.each([
    ['a guest who declined', PAUL, DeclinedGuestError],
    ['a guest of another wedding', EVE, SeatedGuestNotFoundError],
    ['an unknown guest', UNKNOWN_ID, SeatedGuestNotFoundError],
  ])('should seat nobody, given %s', async (_, guestId, error) => {
    await expect(execute(WEDDING_ID, coupleTableId, HENRI, guestId)).rejects.toThrow(error);

    expect(guestIdsAt(coupleTableId)).toEqual([]);
  });

  it.each([
    ['an unknown table', WEDDING_ID, () => UNKNOWN_ID],
    ['the table of another wedding', OTHER_WEDDING_ID, () => lilacId],
  ])('should fail, given %s', async (_, weddingId, id) => {
    await expect(execute(weddingId, id(), HENRI)).rejects.toThrow(TableNotFoundError);
  });
});

describe('RemoveGuestFromTableHandler', () => {
  const execute = (weddingId: string, id: string, guestId: string) =>
    new RemoveGuestFromTableHandler(tables, transaction, events).execute(
      new RemoveGuestFromTableCommand(weddingId, id, guestId),
    );

  it('should free the seat, given a seated guest', async () => {
    await execute(WEDDING_ID, lilacId, JO);

    expect(guestIdsAt(lilacId)).toEqual([]);
    expect(events.events).toEqual([expect.any(TableGuestsChanged)]);
  });

  it('should succeed, given a guest who already left the table', async () => {
    await execute(WEDDING_ID, lilacId, HENRI);

    expect(guestIdsAt(lilacId)).toEqual([JO]);
  });

  it('should fail, given the table of another wedding', async () => {
    await expect(execute(OTHER_WEDDING_ID, lilacId, JO)).rejects.toThrow(TableNotFoundError);
  });
});

describe('DeleteTableHandler', () => {
  const execute = (weddingId: string, id: string) =>
    new DeleteTableHandler(tables, transaction, events).execute(
      new DeleteTableCommand(weddingId, id),
    );

  it('should remove the table, given an existing one', async () => {
    await execute(WEDDING_ID, lilacId);

    expect([...tables.rows.keys()]).toEqual([coupleTableId]);
    expect(events.events).toEqual([expect.any(TableDeleted)]);
  });

  it('should fail, given the table of another wedding', async () => {
    await expect(execute(OTHER_WEDDING_ID, lilacId)).rejects.toThrow(TableNotFoundError);

    expect(tables.rows.size).toBe(2);
  });
});

describe('TableSeatReleaser', () => {
  const releaseSeats = (weddingId: string, ...guestIds: string[]) =>
    new TableSeatReleaser(tables).releaseSeats(weddingId, guestIds);

  it('should free the seats and return the events, given a seated guest and another one', async () => {
    const released = await releaseSeats(WEDDING_ID, JO, PAUL);

    expect(guestIdsAt(lilacId)).toEqual([]);
    expect(released).toEqual([expect.any(TableGuestsChanged)]);
  });

  it('should leave the tables alone, given another wedding', async () => {
    const released = await releaseSeats(OTHER_WEDDING_ID, JO);

    expect(guestIdsAt(lilacId)).toEqual([JO]);
    expect(released).toEqual([]);
  });
});
