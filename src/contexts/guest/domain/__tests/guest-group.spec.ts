import { describe, expect, it } from 'vitest';
import {
  GuestGroupEmptyError,
  GuestGroupNameRequiredError,
  GuestGroupNameTooLongError,
  GuestGroupTooLargeError,
  GuestNameRequiredError,
  GuestNameTooLongError,
  GuestNotFoundError,
} from '../errors/guest.errors';
import { GuestGroupCreated } from '../events/guest-group-created.event';
import { GuestGroupDeleted } from '../events/guest-group-deleted.event';
import { GuestGroupUpdated } from '../events/guest-group-updated.event';
import { GuestsAnswered } from '../events/guests-answered.event';
import { GuestGroup } from '../models/guest-group';
import { GuestStatus } from '../types/guest-status';

const WEDDING_ID = '00000000-0000-4000-8000-000000000001';
const UNKNOWN_ID = '00000000-0000-4000-8000-00000000ffff';
const YESTERDAY = new Date('2027-01-01T10:00:00Z');
const NOW = new Date('2027-01-02T10:00:00Z');
const { PENDING, ATTENDING, DECLINED } = GuestStatus;

const createNamed = (name: string, ...names: string[]) =>
  GuestGroup.create(
    { weddingId: WEDDING_ID, name, guests: names.map((name) => ({ name })) },
    YESTERDAY,
  );

const create = (...names: string[]) => createNamed('Les cousins', ...names);

function existing(...names: string[]) {
  const group = create(...names);
  group.pullDomainEvents();
  return { group, ids: group.toSnapshot().guests.map(({ id }) => id) };
}

const names = (group: GuestGroup) => group.toSnapshot().guests.map(({ name }) => name);
const statuses = (group: GuestGroup) => group.toSnapshot().guests.map(({ status }) => status);

describe('GuestGroup.create', () => {
  it('should keep the order and wait for every answer, given several guests', () => {
    const group = createNamed(' Les voisins ', ' Samir ', 'Chloé');

    expect(group.toSnapshot()).toEqual({
      id: group.id.value,
      weddingId: WEDDING_ID,
      name: 'Les voisins',
      guests: [
        { id: expect.any(String) as string, name: 'Samir', status: PENDING },
        { id: expect.any(String) as string, name: 'Chloé', status: PENDING },
      ],
      createdAt: YESTERDAY,
      updatedAt: YESTERDAY,
    });
    expect(group.pullDomainEvents()).toEqual([
      new GuestGroupCreated(group.id.value, WEDDING_ID, YESTERDAY),
    ]);
  });

  it('should reject the group, given no guest', () => {
    expect(() => create()).toThrow(GuestGroupEmptyError);
  });

  it('should accept 20 guests and reject 21, given a large group', () => {
    const guests = Array.from({ length: 21 }, (_, index) => `Cousin ${index}`);

    expect(names(create(...guests.slice(1)))).toHaveLength(20);
    expect(() => create(...guests)).toThrow(GuestGroupTooLargeError);
  });

  it('should reject the group, given a blank group name', () => {
    expect(() => createNamed('  ', 'Samir')).toThrow(GuestGroupNameRequiredError);
  });

  it('should accept 80 characters and reject 81, given a long group name', () => {
    expect(createNamed('a'.repeat(80), 'Samir').toSnapshot().name).toHaveLength(80);
    expect(() => createNamed('a'.repeat(81), 'Samir')).toThrow(GuestGroupNameTooLongError);
  });

  it('should reject the group, given a blank guest name', () => {
    expect(() => create('Samir', '  ')).toThrow(GuestNameRequiredError);
  });

  it('should accept 80 characters and reject 81, given a long guest name', () => {
    expect(names(create('a'.repeat(80)))[0]).toHaveLength(80);
    expect(() => create('a'.repeat(81))).toThrow(GuestNameTooLongError);
  });
});

describe('GuestGroup.update', () => {
  it('should rename the group and keep its guests, given a group name only', () => {
    const { group } = existing('Samir', 'Chloé');

    group.update({ name: ' Les voisins ' }, NOW);

    expect(group.toSnapshot()).toMatchObject({ name: 'Les voisins', updatedAt: NOW });
    expect(names(group)).toEqual(['Samir', 'Chloé']);
    expect(group.pullDomainEvents()).toEqual([
      new GuestGroupUpdated(group.id.value, WEDDING_ID, NOW),
    ]);
  });

  it('should keep the group unchanged, given a blank group name', () => {
    const { group } = existing('Samir');

    const update = () => group.update({ name: ' ', guests: [{ name: 'Inès' }] }, NOW);

    expect(update).toThrow(GuestGroupNameRequiredError);
    expect(group.toSnapshot().name).toBe('Les cousins');
    expect(names(group)).toEqual(['Samir']);
  });

  it('should rename, add and remove, given the three changes at once', () => {
    const { group, ids } = existing('Samir', 'Chloé', 'Inès');

    group.update(
      { guests: [{ id: ids[1], name: 'Chloë' }, { name: 'Paul' }], removedGuestIds: [ids[0]!] },
      NOW,
    );

    expect(names(group)).toEqual(['Chloë', 'Inès', 'Paul']);
    expect(group.toSnapshot().updatedAt).toEqual(NOW);
    expect(group.pullDomainEvents()).toEqual([
      new GuestGroupUpdated(group.id.value, WEDDING_ID, NOW),
    ]);
  });

  it('should keep the guests that are not mentioned, given one new guest', () => {
    const { group } = existing('Samir', 'Chloé');

    group.update({ guests: [{ name: 'Inès' }] }, NOW);

    expect(names(group)).toEqual(['Samir', 'Chloé', 'Inès']);
    expect(group.toSnapshot().name).toBe('Les cousins');
  });

  it('should keep the answer, given a new name', () => {
    const { group, ids } = existing('Samir');
    group.answer([{ guestId: ids[0]!, status: ATTENDING }], YESTERDAY);

    group.update({ guests: [{ id: ids[0], name: 'Sami' }] }, NOW);

    expect(names(group)).toEqual(['Sami']);
    expect(statuses(group)).toEqual([ATTENDING]);
  });

  it('should do nothing, given identical names and a guest already removed', () => {
    const { group, ids } = existing('Samir');

    group.update(
      {
        name: ' Les cousins ',
        guests: [{ id: ids[0], name: ' Samir ' }],
        removedGuestIds: [UNKNOWN_ID],
      },
      NOW,
    );

    expect(group.toSnapshot().updatedAt).toEqual(YESTERDAY);
    expect(group.pullDomainEvents()).toEqual([]);
  });

  it('should reject the change, given the removal of every guest', () => {
    const { group, ids } = existing('Samir', 'Chloé');

    expect(() => group.update({ removedGuestIds: ids }, NOW)).toThrow(GuestGroupEmptyError);
    expect(names(group)).toEqual(['Samir', 'Chloé']);
  });

  it('should replace the only guest, given an addition and a removal', () => {
    const { group, ids } = existing('Samir');

    group.update({ guests: [{ name: 'Chloé' }], removedGuestIds: ids }, NOW);

    expect(names(group)).toEqual(['Chloé']);
  });

  it('should keep the group unchanged, given an unknown guest', () => {
    const { group } = existing('Samir');

    const update = () =>
      group.update({ guests: [{ name: 'Inès' }, { id: UNKNOWN_ID, name: 'Paul' }] }, NOW);

    expect(update).toThrow(GuestNotFoundError);
    expect(names(group)).toEqual(['Samir']);
  });
});

describe('GuestGroup.answer', () => {
  it('should let each guest answer differently, given two answers', () => {
    const { group, ids } = existing('Samir', 'Chloé', 'Inès');

    group.answer(
      [
        { guestId: ids[0]!, status: DECLINED },
        { guestId: ids[1]!, status: ATTENDING },
      ],
      NOW,
    );

    expect(statuses(group)).toEqual([DECLINED, ATTENDING, PENDING]);
    expect(group.toSnapshot().updatedAt).toEqual(NOW);
    expect(group.pullDomainEvents()).toEqual([new GuestsAnswered(group.id.value, WEDDING_ID, NOW)]);
  });

  it('should do nothing, given the answer already known', () => {
    const { group, ids } = existing('Samir');

    group.answer([{ guestId: ids[0]!, status: PENDING }], NOW);

    expect(group.toSnapshot().updatedAt).toEqual(YESTERDAY);
    expect(group.pullDomainEvents()).toEqual([]);
  });

  it('should record no answer at all, given one unknown guest', () => {
    const { group, ids } = existing('Samir');

    const answer = () =>
      group.answer(
        [
          { guestId: ids[0]!, status: ATTENDING },
          { guestId: UNKNOWN_ID, status: ATTENDING },
        ],
        NOW,
      );

    expect(answer).toThrow(GuestNotFoundError);
    expect(statuses(group)).toEqual([PENDING]);
  });
});

describe('GuestGroup.delete', () => {
  it('should emit GuestGroupDeleted, given a deletion', () => {
    const { group } = existing('Samir');

    group.delete(NOW);

    expect(group.pullDomainEvents()).toEqual([
      new GuestGroupDeleted(group.id.value, WEDDING_ID, NOW),
    ]);
  });
});
