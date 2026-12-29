import { beforeEach, describe, expect, it } from 'vitest';
import {
  FakeWeddingTransaction,
  Journal,
  RecordingEventPublisher,
} from '@/shared/application/__tests/fakes';
import type { DomainEvent } from '@/shared/domain/domain-event';
import { GuestGroupNotFoundError } from '../../domain/errors/guest.errors';
import { GuestGroupCreated } from '../../domain/events/guest-group-created.event';
import { GuestGroupDeleted } from '../../domain/events/guest-group-deleted.event';
import { GuestGroupUpdated } from '../../domain/events/guest-group-updated.event';
import { GuestsAnswered } from '../../domain/events/guests-answered.event';
import { GuestGroup, type GuestAnswer } from '../../domain/models/guest-group';
import { GuestStatus } from '../../domain/types/guest-status';
import { GuestGroupsInMemoryRepository } from '../../infrastructure/repositories/guest-groups-in-memory.repository';
import type { SeatReleaser } from '../seat-releaser';
import { AnswerForGuestsCommand } from '../commands/answer-for-guests/answer-for-guests.command';
import { AnswerForGuestsHandler } from '../commands/answer-for-guests/answer-for-guests.handler';
import { CreateGuestGroupCommand } from '../commands/create-guest-group/create-guest-group.command';
import { CreateGuestGroupHandler } from '../commands/create-guest-group/create-guest-group.handler';
import { DeleteGuestGroupCommand } from '../commands/delete-guest-group/delete-guest-group.command';
import { DeleteGuestGroupHandler } from '../commands/delete-guest-group/delete-guest-group.handler';
import { UpdateGuestGroupCommand } from '../commands/update-guest-group/update-guest-group.command';
import { UpdateGuestGroupHandler } from '../commands/update-guest-group/update-guest-group.handler';

const WEDDING_ID = '00000000-0000-4000-8000-000000000001';
const OTHER_WEDDING_ID = '00000000-0000-4000-8000-000000000002';
const UNKNOWN_ID = '00000000-0000-4000-8000-00000000ffff';
const { PENDING, ATTENDING, DECLINED } = GuestStatus;

const aGroup = (name: string, ...names: string[]) =>
  GuestGroup.create(
    { weddingId: WEDDING_ID, name, guests: names.map((name) => ({ name })) },
    new Date('2027-01-01T10:00:00Z'),
  );

const couple = aGroup('Les voisins', 'Samir', 'Chloé');
const granny = aGroup('Mamie Jo', 'Mamie Jo');
const coupleId = couple.id.value;
const [samirId, chloeId] = couple.toSnapshot().guests.map(({ id }) => id) as [string, string];

class RecordingSeatReleaser implements SeatReleaser {
  readonly guestIds: string[] = [];

  async releaseSeats(weddingId: string, guestIds: readonly string[]): Promise<DomainEvent[]> {
    this.guestIds.push(...guestIds);
    return guestIds.map(() => ({ weddingId, occurredAt: new Date() }));
  }
}

let journal: Journal;
let events: RecordingEventPublisher;
let transaction: FakeWeddingTransaction;
let repository: GuestGroupsInMemoryRepository;
let seatReleaser: RecordingSeatReleaser;

beforeEach(() => {
  journal = new Journal();
  events = new RecordingEventPublisher(journal);
  transaction = new FakeWeddingTransaction(journal);
  repository = new GuestGroupsInMemoryRepository([couple, granny]);
  seatReleaser = new RecordingSeatReleaser();
});

const guestsOf = (id: string) =>
  repository.rows.get(id)?.guests.map(({ name, status }) => ({ name, status }));

describe('CreateGuestGroupHandler', () => {
  it('should store the group and return its id, given two guests', async () => {
    const handler = new CreateGuestGroupHandler(repository, transaction, events);

    const id = await handler.execute(
      new CreateGuestGroupCommand(WEDDING_ID, 'Les cousins', [{ name: 'Inès' }, { name: 'Paul' }]),
    );

    expect(repository.rows.get(id)?.name).toBe('Les cousins');
    expect(guestsOf(id)).toEqual([
      { name: 'Inès', status: PENDING },
      { name: 'Paul', status: PENDING },
    ]);
    expect(events.events).toEqual([expect.any(GuestGroupCreated)]);
    expect(journal.entries).toEqual(['commit', 'publish']);
  });
});

describe('UpdateGuestGroupHandler', () => {
  const execute = (weddingId: string, id: string) =>
    new UpdateGuestGroupHandler(repository, transaction, events).execute(
      new UpdateGuestGroupCommand(weddingId, id, {
        name: 'La coloc',
        guests: [{ name: 'Inès' }],
        removedGuestIds: [samirId],
      }),
    );

  it('should store the changes, given an existing group', async () => {
    await execute(WEDDING_ID, coupleId);

    expect(repository.rows.get(coupleId)?.name).toBe('La coloc');
    expect(guestsOf(coupleId)).toEqual([
      { name: 'Chloé', status: PENDING },
      { name: 'Inès', status: PENDING },
    ]);
    expect(events.events).toEqual([expect.any(GuestGroupUpdated)]);
    expect(journal.entries).toEqual(['commit', 'publish']);
  });

  it.each([
    ['an unknown group', WEDDING_ID, UNKNOWN_ID],
    ['the group of another wedding', OTHER_WEDDING_ID, coupleId],
  ])('should fail, given %s', async (_, weddingId, id) => {
    await expect(execute(weddingId, id)).rejects.toThrow(GuestGroupNotFoundError);
  });
});

describe('AnswerForGuestsHandler', () => {
  const answer = (weddingId: string, id: string, answers: GuestAnswer[]) =>
    new AnswerForGuestsHandler(repository, seatReleaser, transaction, events).execute(
      new AnswerForGuestsCommand(weddingId, id, answers),
    );
  const execute = (weddingId: string, id: string) =>
    answer(weddingId, id, [{ guestId: samirId, status: ATTENDING }]);

  it('should store the answer, given one guest of the group', async () => {
    await execute(WEDDING_ID, coupleId);

    expect(guestsOf(coupleId)).toEqual([
      { name: 'Samir', status: ATTENDING },
      { name: 'Chloé', status: PENDING },
    ]);
    expect(events.events).toEqual([expect.any(GuestsAnswered)]);
    expect(journal.entries).toEqual(['commit', 'publish']);
    expect(seatReleaser.guestIds).toEqual([]);
  });

  it('should release the seat of those who decline only, given two answers', async () => {
    await answer(WEDDING_ID, coupleId, [
      { guestId: samirId, status: ATTENDING },
      { guestId: chloeId, status: DECLINED },
    ]);

    expect(seatReleaser.guestIds).toEqual([chloeId]);
    expect(events.events).toHaveLength(2);
    expect(journal.entries).toEqual(['commit', 'publish']);
  });

  it.each([
    ['an unknown group', WEDDING_ID, UNKNOWN_ID],
    ['the group of another wedding', OTHER_WEDDING_ID, coupleId],
  ])('should fail, given %s', async (_, weddingId, id) => {
    await expect(execute(weddingId, id)).rejects.toThrow(GuestGroupNotFoundError);
  });
});

describe('DeleteGuestGroupHandler', () => {
  const execute = (weddingId: string, id: string) =>
    new DeleteGuestGroupHandler(repository, transaction, events).execute(
      new DeleteGuestGroupCommand(weddingId, id),
    );

  it('should remove the group, given an existing one', async () => {
    await execute(WEDDING_ID, coupleId);

    expect([...repository.rows.keys()]).toEqual([granny.id.value]);
    expect(events.events).toEqual([expect.any(GuestGroupDeleted)]);
  });

  it.each([
    ['an unknown group', WEDDING_ID, UNKNOWN_ID],
    ['the group of another wedding', OTHER_WEDDING_ID, coupleId],
  ])('should fail, given %s', async (_, weddingId, id) => {
    await expect(execute(weddingId, id)).rejects.toThrow(GuestGroupNotFoundError);
    expect(repository.rows.size).toBe(2);
  });
});
