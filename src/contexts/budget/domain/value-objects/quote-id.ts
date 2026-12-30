import { UniqueId } from '@/shared/domain/unique-id';

export class QuoteId extends UniqueId {
  static generate(): QuoteId {
    return new QuoteId(UniqueId.newValue());
  }

  static from(value: string): QuoteId {
    return new QuoteId(UniqueId.parse(value));
  }
}
