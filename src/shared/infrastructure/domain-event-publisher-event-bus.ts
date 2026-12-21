import { Injectable } from '@nestjs/common';
import { EventBus } from '@nestjs/cqrs';
import type { DomainEventPublisher } from '../application/domain-event-publisher';
import type { DomainEvent } from '../domain/domain-event';

@Injectable()
export class DomainEventPublisherEventBus implements DomainEventPublisher {
  constructor(private readonly eventBus: EventBus) {}

  publishAll(events: DomainEvent[]): void {
    this.eventBus.publishAll(events);
  }
}
