import type { DomainEvent } from './domain-event';
import type { UniqueId } from './unique-id';

export abstract class AggregateRoot<TId extends UniqueId> {
  private domainEvents: DomainEvent[] = [];

  protected constructor(
    readonly id: TId,
    readonly weddingId: string,
  ) {}

  protected addDomainEvent(event: DomainEvent): void {
    this.domainEvents.push(event);
  }

  /** Called by the command handlers once the aggregate is persisted. */
  pullDomainEvents(): DomainEvent[] {
    const events = this.domainEvents;
    this.domainEvents = [];
    return events;
  }
}
