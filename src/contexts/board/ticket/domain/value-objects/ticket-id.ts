import { UniqueId } from '@/shared/domain/unique-id';

export class TicketId extends UniqueId {
  static generate(): TicketId {
    return new TicketId(UniqueId.newValue());
  }

  static from(value: string): TicketId {
    return new TicketId(UniqueId.parse(value));
  }
}
