import type { DomainEvent } from '../domain/domain-event';

export const DOMAIN_EVENT_PUBLISHER = Symbol('DOMAIN_EVENT_PUBLISHER');

export interface DomainEventPublisher {
  publishAll(events: DomainEvent[]): void;
}
