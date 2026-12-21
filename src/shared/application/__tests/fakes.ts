import type { DomainEvent } from '@/shared/domain/domain-event';
import type { DomainEventPublisher } from '../domain-event-publisher';
import type { WeddingTransaction } from '../wedding-transaction';

/** Records in one journal what must happen in order. */
export class Journal {
  readonly entries: string[] = [];
}

export class FakeWeddingTransaction implements WeddingTransaction {
  constructor(private readonly journal = new Journal()) {}

  async run<T>(_weddingId: string, work: () => Promise<T>): Promise<T> {
    const result = await work();
    this.journal.entries.push('commit');
    return result;
  }
}

export class RecordingEventPublisher implements DomainEventPublisher {
  readonly events: DomainEvent[] = [];

  constructor(private readonly journal = new Journal()) {}

  publishAll(events: DomainEvent[]): void {
    this.events.push(...events);
    this.journal.entries.push('publish');
  }
}
