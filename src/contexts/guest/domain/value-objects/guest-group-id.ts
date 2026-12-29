import { UniqueId } from '@/shared/domain/unique-id';

export class GuestGroupId extends UniqueId {
  static generate(): GuestGroupId {
    return new GuestGroupId(UniqueId.newValue());
  }

  static from(value: string): GuestGroupId {
    return new GuestGroupId(UniqueId.parse(value));
  }
}
