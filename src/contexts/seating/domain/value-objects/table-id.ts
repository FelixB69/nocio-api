import { UniqueId } from '@/shared/domain/unique-id';

export class TableId extends UniqueId {
  static generate(): TableId {
    return new TableId(UniqueId.newValue());
  }

  static from(value: string): TableId {
    return new TableId(UniqueId.parse(value));
  }
}
