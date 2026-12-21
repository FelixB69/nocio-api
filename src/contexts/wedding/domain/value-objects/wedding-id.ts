import { UniqueId } from '@/shared/domain/unique-id';

export class WeddingId extends UniqueId {
  static generate(): WeddingId {
    return new WeddingId(UniqueId.newValue());
  }

  static from(value: string): WeddingId {
    return new WeddingId(UniqueId.parse(value));
  }
}
