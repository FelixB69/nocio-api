import type { DomainEvent } from '@/shared/domain/domain-event';

export class GuestGroupDeleted implements DomainEvent {
  constructor(
    readonly guestGroupId: string,
    readonly weddingId: string,
    readonly occurredAt: Date,
  ) {}
}
