import { UniqueId } from '@/shared/domain/unique-id';

export class GuestId extends UniqueId {
  static generate(): GuestId {
    return new GuestId(UniqueId.newValue());
  }

  static from(value: string): GuestId {
    return new GuestId(UniqueId.parse(value));
  }
}
