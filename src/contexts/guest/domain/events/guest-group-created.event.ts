import type { DomainEvent } from '@/shared/domain/domain-event';

export class GuestGroupCreated implements DomainEvent {
  constructor(
    readonly guestGroupId: string,
    readonly weddingId: string,
    readonly occurredAt: Date,
  ) {}
}
