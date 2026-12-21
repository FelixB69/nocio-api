import { UniqueId } from '@/shared/domain/unique-id';

export class CategoryId extends UniqueId {
  static generate(): CategoryId {
    return new CategoryId(UniqueId.newValue());
  }

  static from(value: string): CategoryId {
    return new CategoryId(UniqueId.parse(value));
  }
}
