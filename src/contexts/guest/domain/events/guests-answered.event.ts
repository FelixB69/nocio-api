import type { DomainEvent } from '@/shared/domain/domain-event';

export class GuestsAnswered implements DomainEvent {
  constructor(
    readonly guestGroupId: string,
    readonly weddingId: string,
    readonly occurredAt: Date,
  ) {}
}
