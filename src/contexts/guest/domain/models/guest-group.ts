import { AggregateRoot } from '@/shared/domain/aggregate-root';
import { GUEST_GROUP_MAX_SIZE } from '../constants/guest.constants';
import {
  GuestGroupEmptyError,
  GuestGroupTooLargeError,
  GuestNotFoundError,
} from '../errors/guest.errors';
import { GuestGroupCreated } from '../events/guest-group-created.event';
import { GuestGroupDeleted } from '../events/guest-group-deleted.event';
import { GuestGroupUpdated } from '../events/guest-group-updated.event';
import { GuestsAnswered } from '../events/guests-answered.event';
import type { GuestStatus } from '../types/guest-status';
import { GuestGroupId } from '../value-objects/guest-group-id';
import { GuestId } from '../value-objects/guest-id';
import { Guest, type GuestSnapshot } from './guest';

export interface GuestGroupSnapshot {
  readonly id: string;
  readonly weddingId: string;
  readonly guests: readonly GuestSnapshot[];
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface NewGuest {
  readonly name: string;
}

export interface GuestGroupChanges {
  readonly guests?: readonly (NewGuest & { readonly id?: string })[];
  readonly removedGuestIds?: readonly string[];
}

export interface GuestAnswer {
  readonly guestId: string;
  readonly status: GuestStatus;
}

interface GuestGroupProps {
  guests: readonly Guest[];
  readonly createdAt: Date;
  updatedAt: Date;
}

export class GuestGroup extends AggregateRoot<GuestGroupId> {
  private constructor(
    id: GuestGroupId,
    weddingId: string,
    private readonly props: GuestGroupProps,
  ) {
    super(id, weddingId);
  }

  static create(
    { weddingId, guests }: { weddingId: string; guests: readonly NewGuest[] },
    now: Date,
  ): GuestGroup {
    const group = new GuestGroup(GuestGroupId.generate(), weddingId, {
      guests: withValidSize(guests.map(({ name }) => Guest.create(name))),
      createdAt: now,
      updatedAt: now,
    });
    group.addDomainEvent(new GuestGroupCreated(group.id.value, weddingId, now));
    return group;
  }

  static reconstitute(snapshot: GuestGroupSnapshot): GuestGroup {
    return new GuestGroup(GuestGroupId.from(snapshot.id), snapshot.weddingId, {
      guests: snapshot.guests.map((guest) => Guest.reconstitute(guest)),
      createdAt: snapshot.createdAt,
      updatedAt: snapshot.updatedAt,
    });
  }

  update({ guests = [], removedGuestIds = [] }: GuestGroupChanges, now: Date): void {
    const removed = removedGuestIds.map((id) => GuestId.from(id));
    const kept = this.props.guests.filter((guest) => !removed.some((id) => id.equals(guest.id)));
    const updated = guests.reduce<readonly Guest[]>(
      (current, { id, name }) =>
        id === undefined
          ? [...current, Guest.create(name)]
          : changeGuest(current, id, (guest) => guest.rename(name)),
      kept,
    );

    if (this.replaceGuests(withValidSize(updated), now)) {
      this.addDomainEvent(new GuestGroupUpdated(this.id.value, this.weddingId, now));
    }
  }

  answer(answers: readonly GuestAnswer[], now: Date): void {
    const answered = answers.reduce(
      (current, { guestId, status }) =>
        changeGuest(current, guestId, (guest) => guest.answer(status)),
      this.props.guests,
    );

    if (this.replaceGuests(answered, now)) {
      this.addDomainEvent(new GuestsAnswered(this.id.value, this.weddingId, now));
    }
  }

  delete(now: Date): void {
    this.addDomainEvent(new GuestGroupDeleted(this.id.value, this.weddingId, now));
  }

  toSnapshot(): GuestGroupSnapshot {
    const { guests, createdAt, updatedAt } = this.props;
    return {
      id: this.id.value,
      weddingId: this.weddingId,
      guests: guests.map((guest) => guest.toSnapshot()),
      createdAt,
      updatedAt,
    };
  }

  private replaceGuests(guests: readonly Guest[], now: Date): boolean {
    const current = this.props.guests;
    const unchanged =
      guests.length === current.length && guests.every((guest, index) => guest === current[index]);
    if (unchanged) return false;

    this.props.guests = guests;
    this.props.updatedAt = now;
    return true;
  }
}

function withValidSize(guests: readonly Guest[]): readonly Guest[] {
  if (guests.length === 0) throw new GuestGroupEmptyError();
  if (guests.length > GUEST_GROUP_MAX_SIZE) throw new GuestGroupTooLargeError();
  return guests;
}

function changeGuest(
  guests: readonly Guest[],
  rawId: string,
  change: (guest: Guest) => Guest,
): readonly Guest[] {
  const id = GuestId.from(rawId);
  if (!guests.some((guest) => guest.id.equals(id))) throw new GuestNotFoundError();
  return guests.map((guest) => (guest.id.equals(id) ? change(guest) : guest));
}
